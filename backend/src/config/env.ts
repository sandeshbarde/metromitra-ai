import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../.env' });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-3.5-flash-lite'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(120),
  AI_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(25),
  API_AUTH_TOKEN: z.string().optional(),
  AUTH_SESSION_SECRET: z.string().optional()
});

const rawEnv = envSchema.parse(process.env);

if (rawEnv.NODE_ENV === 'production') {
  if (!rawEnv.AUTH_SESSION_SECRET || rawEnv.AUTH_SESSION_SECRET.length < 32) {
    throw new Error(
      'SECURITY_CONFIG_ERROR: AUTH_SESSION_SECRET must be set to at least 32 characters in production.'
    );
  }
}

export const env = {
  ...rawEnv,
  AUTH_SESSION_SECRET:
    rawEnv.AUTH_SESSION_SECRET && rawEnv.AUTH_SESSION_SECRET.length >= 16
      ? rawEnv.AUTH_SESSION_SECRET
      : crypto.randomBytes(32).toString('hex')
};
