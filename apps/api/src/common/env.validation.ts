import * as Joi from 'joi';

/**
 * Fail fast on boot when required configuration is missing (Plan 5.2).
 */
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  API_PORT: Joi.number().optional(),

  DATABASE_URL: Joi.string().required(),
  DIRECT_URL: Joi.string().required(),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  FRONTEND_URL: Joi.string().default('http://localhost:3100'),
  ADMIN_URL: Joi.string().allow('').optional(),
  CORS_ORIGIN: Joi.string().allow('').optional(),

  STRIPE_SECRET_KEY: Joi.string().allow('').optional(),
  STRIPE_WEBHOOK_SECRET: Joi.string().allow('').optional(),
  VITE_STRIPE_PUBLIC_KEY: Joi.string().allow('').optional(),
  FLUTTERWAVE_SECRET_KEY: Joi.string().allow('').optional(),
  FLUTTERWAVE_PUBLIC_KEY: Joi.string().allow('').optional(),
  FLUTTERWAVE_WEBHOOK_HASH: Joi.string().allow('').optional(),
  MOMO_API_USER_ID: Joi.string().allow('').optional(),
  MOMO_API_KEY: Joi.string().allow('').optional(),

  RESEND_API_KEY: Joi.string().allow('').optional(),
  EMAIL_FROM: Joi.string().allow('').optional(),
  SUPABASE_URL: Joi.string().allow('').optional(),
  SUPABASE_SERVICE_ROLE_KEY: Joi.string().allow('').optional(),

  REDIS_URL: Joi.string().allow('').optional(),
  RATE_LIMIT_MAX_REQUESTS: Joi.number().default(100),
});
