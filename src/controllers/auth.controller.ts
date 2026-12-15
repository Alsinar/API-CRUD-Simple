import type { Request, Response } from 'express';
import { User, type UserDocument } from '../models/user.model';
import { AppError } from '../utils/AppError';
import { pick } from '../utils/pick';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  type TokenPayload,
} from '../utils/tokens';

// Issues a new token pair and stores the refresh token hash (one active session per user).
const issueTokens = async (user: UserDocument) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(refreshToken) });
  return { accessToken, refreshToken };
};

// POST /api/auth/register
export const register = async (req: Request, res: Response) => {
  // `role` is intentionally not accepted: new accounts are always regular users
  const user = await User.create(pick(req.body, ['name', 'email', 'password']));
  const tokens = await issueTokens(user);
  res.status(201).json({ user, ...tokens });
};

// POST /api/auth/login
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  // Same message for both cases so attackers cannot discover which emails are registered
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const tokens = await issueTokens(user);
  res.status(200).json({ user, ...tokens });
};

// POST /api/auth/refresh
export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body ?? {};

  if (typeof refreshToken !== 'string' || !refreshToken) {
    throw new AppError('Refresh token is required', 400);
  }

  let payload: TokenPayload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  if (user.refreshTokenHash !== hashToken(refreshToken)) {
    // A valid but already-rotated token was reused: it may have been stolen.
    // Revoke the current session so the attacker (and the user) must log in again.
    await User.updateOne({ _id: user._id }, { $unset: { refreshTokenHash: 1 } });
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const tokens = await issueTokens(user);
  res.status(200).json(tokens);
};

// POST /api/auth/logout (authenticated)
export const logout = async (req: Request, res: Response) => {
  await User.updateOne({ _id: req.user!._id }, { $unset: { refreshTokenHash: 1 } });
  res.status(204).end();
};

// GET /api/auth/me (authenticated)
export const me = (req: Request, res: Response) => {
  res.status(200).json({ user: req.user });
};
