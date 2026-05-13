import Joi from 'joi';

const passwordRule = Joi.string()
  .min(8)
  .max(128)
  .pattern(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
  .messages({
    'string.pattern.base':
      'Password must include at least one lowercase letter, one uppercase letter, and one number',
  });

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(80).required(),
  email: Joi.string().email().lowercase().required(),
  password: passwordRule.required(),
  phone: Joi.string().pattern(/^[0-9+\-\s()]{7,20}$/).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

export const refreshSchema = Joi.object({
  refreshToken: Joi.string().optional(), // also accepted from httpOnly cookie
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().required(),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().hex().length(64).required(),
  password: passwordRule.required(),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: passwordRule.required(),
});

export const verifyEmailSchema = Joi.object({
  token: Joi.string().hex().length(48).required(),
});
