import { ACTIVITY_ACTIONS, ActivityLog } from '../models/ActivityLog.model.js';
import { RefreshToken } from '../models/RefreshToken.model.js';
import { User } from '../models/User.model.js';
import { ROLES } from '../constants/roles.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import {
  expiresInMs,
  generateOpaqueToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

import { sendPasswordResetEmail, sendVerificationEmail } from './email.service.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

// ---------- Helpers ----------

const sanitize = (userDoc) => {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.passwordChangedAt;
  delete obj.verificationToken;
  delete obj.verificationTokenExpires;
  delete obj.failedLoginAttempts;
  delete obj.lockedUntil;
  return obj;
};

const issueAccessToken = (user) =>
  signAccessToken({ sub: user._id.toString(), role: user.role });

const issueRefreshToken = async (user, { ip, userAgent } = {}) => {
  const token = signRefreshToken({ sub: user._id.toString(), role: user.role });
  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + expiresInMs(env.jwt.refreshExpires)),
    ip,
    userAgent,
  });
  return token;
};

const audit = (action, { actor, ip, userAgent, success = true, metadata = {} }) =>
  ActivityLog.log({
    actor: actor?._id ?? null,
    actorRole: actor?.role ?? null,
    action,
    entity: { kind: 'User', id: actor?._id ?? null },
    metadata,
    ip,
    userAgent,
    success,
  }).catch(() => null);

// ---------- Register ----------

export const registerUser = async ({ name, email, password, phone }, ctx = {}) => {
  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('Email already registered');

  const user = await User.create({ name, email, password, phone, role: ROLES.CITIZEN });

  // Optional: send verification email
  const verifyToken = generateOpaqueToken(24);
  user.verificationToken = hashToken(verifyToken);
  user.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  // Don't block registration if email delivery fails
  try {
    await sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl: `${ctx.appUrl ?? env.corsOrigin}/verify-email?token=${verifyToken}`,
    });
  } catch (e) {
    audit(ACTIVITY_ACTIONS.USER_REGISTERED, {
      actor: user,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
      success: false,
      metadata: { reason: 'verification_email_failed', error: e?.message },
    });
  }


  const accessToken = issueAccessToken(user);
  const refreshToken = await issueRefreshToken(user, ctx);

  audit(ACTIVITY_ACTIONS.USER_REGISTERED, { actor: user, ip: ctx.ip, userAgent: ctx.userAgent });

  return { user: sanitize(user), accessToken, refreshToken };
};

// ---------- Login ----------

export const loginUser = async ({ email, password }, ctx = {}) => {
  const user = await User.findOne({ email }).select(
    '+password +failedLoginAttempts +lockedUntil',
  );
  if (!user || !user.isActive) {
    audit(ACTIVITY_ACTIONS.USER_LOGIN, { ip: ctx.ip, userAgent: ctx.userAgent, success: false, metadata: { email } });
    throw ApiError.unauthorized('Invalid credentials');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw ApiError.forbidden(`Account locked. Try again after ${user.lockedUntil.toISOString()}`);
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    user.failedLoginAttempts = (user.failedLoginAttempts ?? 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    audit(ACTIVITY_ACTIONS.USER_LOGIN, { actor: user, ip: ctx.ip, userAgent: ctx.userAgent, success: false });
    throw ApiError.unauthorized('Invalid credentials');
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = null;
  user.lastLoginAt = new Date();
  user.lastLoginIp = ctx.ip;
  await user.save();

  const accessToken = issueAccessToken(user);
  const refreshToken = await issueRefreshToken(user, ctx);

  audit(ACTIVITY_ACTIONS.USER_LOGIN, { actor: user, ip: ctx.ip, userAgent: ctx.userAgent });

  return { user: sanitize(user), accessToken, refreshToken };
};

// ---------- Refresh (with rotation) ----------

export const refreshTokens = async (incomingToken, ctx = {}) => {
  if (!incomingToken) throw ApiError.unauthorized('Refresh token required');

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingToken);
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const tokenHash = hashToken(incomingToken);
  const stored = await RefreshToken.findOne({ tokenHash, user: decoded.sub });

  if (!stored || !stored.isActive()) {
    // Reuse detected (token already revoked) → revoke entire family for safety
    if (stored?.isRevoked) {
      await RefreshToken.updateMany(
        { user: decoded.sub, isRevoked: false },
        { $set: { isRevoked: true, revokedAt: new Date() } },
      );
    }
    throw ApiError.unauthorized('Refresh token expired or revoked');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) throw ApiError.unauthorized('User no longer active');

  // Rotate
  const newAccess = issueAccessToken(user);
  const newRefresh = await issueRefreshToken(user, ctx);

  stored.isRevoked = true;
  stored.revokedAt = new Date();
  stored.replacedByHash = hashToken(newRefresh);
  await stored.save();

  return { user: sanitize(user), accessToken: newAccess, refreshToken: newRefresh };
};

// ---------- Logout ----------

export const logout = async (incomingToken) => {
  if (!incomingToken) return { ok: true };
  const tokenHash = hashToken(incomingToken);
  await RefreshToken.updateOne(
    { tokenHash, isRevoked: false },
    { $set: { isRevoked: true, revokedAt: new Date() } },
  );
  return { ok: true };
};

export const logoutAll = async (userId) => {
  const result = await RefreshToken.updateMany(
    { user: userId, isRevoked: false },
    { $set: { isRevoked: true, revokedAt: new Date() } },
  );
  return { revoked: result.modifiedCount };
};

// ---------- Forgot / Reset ----------

export const forgotPassword = async (email, ctx = {}) => {
  const user = await User.findOne({ email });
  // Never leak whether the email exists
  if (!user) return { ok: true };

  const plainToken = generateOpaqueToken(32);
  user.passwordResetToken = hashToken(plainToken);
  user.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
  await user.save();

  await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetUrl: `${ctx.appUrl ?? env.corsOrigin}/reset-password?token=${plainToken}`,
  });

  return { ok: true };
};

export const resetPassword = async ({ token, password }) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Invalid or expired reset token');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // Revoke every existing refresh token (force re-login on all devices)
  await logoutAll(user._id);

  audit(ACTIVITY_ACTIONS.USER_PASSWORD_CHANGED, { actor: user, metadata: { via: 'reset' } });

  return { ok: true };
};

// ---------- Change password (authenticated) ----------

export const changePassword = async ({ user, currentPassword, newPassword }) => {
  if (currentPassword === newPassword) {
    throw ApiError.badRequest('New password must differ from current password');
  }

  const fresh = await User.findById(user._id).select('+password');
  const ok = await fresh.comparePassword(currentPassword);
  if (!ok) throw ApiError.unauthorized('Current password is incorrect');

  fresh.password = newPassword;
  await fresh.save();

  await logoutAll(user._id);

  audit(ACTIVITY_ACTIONS.USER_PASSWORD_CHANGED, { actor: user, metadata: { via: 'change' } });

  return { ok: true };
};

// ---------- Email verification ----------

export const verifyEmail = async (token) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    verificationToken: tokenHash,
    verificationTokenExpires: { $gt: new Date() },
  }).select('+verificationToken +verificationTokenExpires');

  if (!user) throw ApiError.badRequest('Invalid or expired verification token');

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save();
  return { ok: true };
};

// ---------- Current user ----------

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user;
};
