import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/jwt.js';

const extractToken = (req) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  if (req.cookies?.accessToken) return req.cookies.accessToken;
  return null;
};

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Authentication required');

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw ApiError.unauthorized('Access token expired');
    throw ApiError.unauthorized('Invalid token');
  }

  const user = await User.findById(decoded.sub).select('+passwordChangedAt');
  if (!user || !user.isActive) throw ApiError.unauthorized('User no longer exists');

  // Invalidate tokens issued before the last password change
  if (user.changedPasswordAfter(decoded.iat)) {
    throw ApiError.unauthorized('Password recently changed — please log in again');
  }

  req.user = user;
  next();
});

export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) return next(ApiError.forbidden('Insufficient permissions'));
    return next();
  };

/**
 * Soft auth — populates req.user if a valid token is present, but does not reject otherwise.
 * Useful for endpoints whose behavior changes based on auth state (e.g. public complaint listings).
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (user?.isActive && !user.changedPasswordAfter(decoded.iat)) req.user = user;
  } catch {
    // ignore — proceed unauthenticated
  }
  return next();
});
