import { rateLimit } from 'express-rate-limit';
import { config } from '../config/env';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// General limit for every /api route
export const apiLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: config.rateLimit.apiMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later' },
});

// Stricter limit for login/register to slow down brute-force attacks
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: config.rateLimit.authMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts, please try again later' },
});
