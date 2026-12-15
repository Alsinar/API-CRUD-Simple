import type { NextFunction, Request, Response } from 'express';
import { User, type Role } from '../models/user.model';
import { AppError } from '../utils/AppError';
import { verifyAccessToken, type TokenPayload } from '../utils/tokens';

// Requires a valid `Authorization: Bearer <accessToken>` header and loads the user into req.user.
export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Authentication required', 401);
  }

  let payload: TokenPayload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new AppError('Invalid or expired access token', 401);
  }

  // Loading the user on every request means role changes and deleted accounts take effect immediately
  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError('User no longer exists', 401);
  }

  req.user = user;
  next();
};

// Must run after `authenticate`. Usage: authorize('admin')
export const authorize =
  (...allowedRoles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new AppError('You do not have permission to perform this action', 403);
    }
    next();
  };
