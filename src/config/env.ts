import 'dotenv/config';
import type { SignOptions } from 'jsonwebtoken';

const REQUIRED_VARS = ['MONGODB_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'] as const;

const missing = REQUIRED_VARS.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different');
}

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

type ExpiresIn = NonNullable<SignOptions['expiresIn']>;

const nodeEnv = process.env.NODE_ENV ?? 'development';

export const config = {
  nodeEnv,
  isTest: nodeEnv === 'test',
  isProduction: nodeEnv === 'production',
  port: toNumber(process.env.PORT, 3000),
  mongoUri: process.env.MONGODB_URI as string,
  logLevel: process.env.LOG_LEVEL ?? (nodeEnv === 'test' ? 'silent' : 'info'),
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET as string,
    refreshSecret: process.env.JWT_REFRESH_SECRET as string,
    accessExpiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as ExpiresIn,
    refreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d') as ExpiresIn,
  },
  rateLimit: {
    // Max requests per 15 minutes for every /api route
    apiMax: toNumber(process.env.RATE_LIMIT_MAX, 100),
    // Max login/register attempts per 15 minutes
    authMax: toNumber(process.env.AUTH_RATE_LIMIT_MAX, 10),
  },
  // Comma-separated list of allowed origins. Empty = cross-origin requests are blocked.
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  // Set to true when running behind a reverse proxy (Render, Heroku, Nginx...)
  // so the rate limiter sees the real client IP.
  trustProxy: process.env.TRUST_PROXY === 'true',
};
