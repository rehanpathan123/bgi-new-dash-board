import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

/**
 * Email transport stub. In production, swap the `transport()` body to use
 * Nodemailer / SendGrid / SES / Resend. The public API (`sendMail`) stays the same.
 */
const transport = async ({ to, subject, html, text }) => {
  if (env.isProd) {
    // TODO: wire real transport (e.g. Nodemailer + SES)
    logger.warn(`[email] No transport configured — would have sent "${subject}" to ${to}`);
    return { mocked: true };
  }
  logger.info(`[email DEV] to=${to} subject="${subject}"`);
  logger.info(`[email DEV] body: ${text ?? html?.replace(/<[^>]+>/g, ' ').trim()}`);
  return { mocked: true };
};

export const sendMail = (opts) => transport(opts);

// ---------- Pre-built templates ----------

export const sendPasswordResetEmail = ({ to, name, resetUrl }) =>
  sendMail({
    to,
    subject: 'Reset your Grievance System password',
    text: `Hi ${name}, reset your password using this link (valid 15 minutes): ${resetUrl}`,
    html: `
      <p>Hi ${name},</p>
      <p>We received a request to reset your password. The link is valid for 15 minutes.</p>
      <p><a href="${resetUrl}">Reset password</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
    `,
  });

export const sendVerificationEmail = ({ to, name, verifyUrl }) =>
  sendMail({
    to,
    subject: 'Verify your email',
    text: `Hi ${name}, verify your email: ${verifyUrl}`,
    html: `<p>Hi ${name},</p><p>Verify your email by clicking <a href="${verifyUrl}">here</a>.</p>`,
  });
