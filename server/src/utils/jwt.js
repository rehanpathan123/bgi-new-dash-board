import { createHash, randomBytes } from 'node:crypto';

import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

export const signAccessToken = (payload) =>
  jwt.sign(payload, env.jwt.accessSecret, { expiresIn: env.jwt.accessExpires });

export const signRefreshToken = (payload) =>
  jwt.sign(payload, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpires });

export const verifyAccessToken = (token) => jwt.verify(token, env.jwt.accessSecret);

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.refreshSecret);

export const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export const generateOpaqueToken = (bytes = 32) => randomBytes(bytes).toString('hex');

/**
 * Convert a `jsonwebtoken`-style expiration string (e.g. "7d", "15m") to ms.
 * Falls back to interpreting bare numbers as seconds.
 */
export const expiresInMs = (value) => {
  if (typeof value === 'number') return value * 1000;
  const match = /^(\d+)([smhdwy])$/.exec(String(value).trim());
  if (!match) return Number(value) * 1000;
  const n = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1e3, m: 60e3, h: 36e5, d: 864e5, w: 6048e5, y: 31536e6 };
  return n * (multipliers[unit] ?? 1e3);
};
