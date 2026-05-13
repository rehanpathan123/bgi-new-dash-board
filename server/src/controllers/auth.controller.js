import { StatusCodes } from 'http-status-codes';

import { env } from '../config/env.js';
import * as authService from '../services/auth.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { expiresInMs } from '../utils/jwt.js';

const REFRESH_COOKIE = 'refreshToken';

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    maxAge: expiresInMs(env.jwt.refreshExpires),
    path: '/api',
  });
};

const clearRefreshCookie = (res) =>
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/api',
  });

const ctxFrom = (req) => ({
  ip: req.ip,
  userAgent: req.get('user-agent'),
  appUrl: env.corsOrigin,
});

const incomingRefresh = (req) => req.body?.refreshToken ?? req.cookies?.[REFRESH_COOKIE];

// ---------- Handlers ----------

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body, ctxFrom(req));
  setRefreshCookie(res, result.refreshToken);
  return new ApiResponse(StatusCodes.CREATED, result, 'Registered successfully').send(res);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body, ctxFrom(req));
  setRefreshCookie(res, result.refreshToken);
  return new ApiResponse(StatusCodes.OK, result, 'Logged in successfully').send(res);
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await authService.refreshTokens(incomingRefresh(req), ctxFrom(req));
  setRefreshCookie(res, result.refreshToken);
  return new ApiResponse(StatusCodes.OK, result, 'Token refreshed').send(res);
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(incomingRefresh(req));
  clearRefreshCookie(res);
  return new ApiResponse(StatusCodes.OK, { ok: true }, 'Logged out').send(res);
});

export const logoutAll = asyncHandler(async (req, res) => {
  const result = await authService.logoutAll(req.user._id);
  clearRefreshCookie(res);
  return new ApiResponse(StatusCodes.OK, result, 'All sessions revoked').send(res);
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  return new ApiResponse(StatusCodes.OK, { user }).send(res);
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email, ctxFrom(req));
  return new ApiResponse(
    StatusCodes.OK,
    { ok: true },
    'If that email exists, a reset link has been sent.',
  ).send(res);
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  clearRefreshCookie(res);
  return new ApiResponse(StatusCodes.OK, { ok: true }, 'Password reset successful').send(res);
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword({
    user: req.user,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });
  clearRefreshCookie(res);
  return new ApiResponse(StatusCodes.OK, { ok: true }, 'Password changed').send(res);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  await authService.verifyEmail(req.body.token);
  return new ApiResponse(StatusCodes.OK, { ok: true }, 'Email verified').send(res);
});
