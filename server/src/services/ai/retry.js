import { logger } from '../../config/logger.js';

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

const isRetryable = (err) => {
  if (!err) return false;
  if (err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT' || err.code === 'ENOTFOUND') return true;
  const status = err.status ?? err.response?.status;
  return status ? RETRYABLE_STATUS.has(status) : false;
};

/**
 * Run `fn` with exponential backoff + full jitter.
 * Stops early on non-retryable errors and on the configured attempt cap.
 */
export const withRetry = async (fn, { retries = 3, baseDelayMs = 400, label = 'ai-call' } = {}) => {
  let attempt = 0;
  let lastErr;

  while (attempt <= retries) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isRetryable(err) || attempt === retries) break;
      const delay = Math.floor(Math.random() * (baseDelayMs * 2 ** attempt));
      logger.warn(`[${label}] retry ${attempt + 1}/${retries} in ${delay}ms (${err.message})`);
      await new Promise((r) => setTimeout(r, delay));
      attempt += 1;
    }
  }
  throw lastErr;
};
