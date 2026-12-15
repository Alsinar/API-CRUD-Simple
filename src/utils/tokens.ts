import crypto from 'crypto';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { config } from '../config/env';

interface TokenSubject {
  _id: { toString(): string };
}

export interface TokenPayload extends JwtPayload {
  sub: string;
}

export const signAccessToken = (user: TokenSubject): string =>
  jwt.sign({ sub: user._id.toString() }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
  });

// `jwtid` makes every refresh token unique, even when two are issued in the same second.
export const signRefreshToken = (user: TokenSubject): string =>
  jwt.sign({ sub: user._id.toString() }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
    jwtid: crypto.randomUUID(),
  });

const verify = (token: string, secret: string): TokenPayload => {
  const payload = jwt.verify(token, secret);
  if (typeof payload === 'string' || typeof payload.sub !== 'string') {
    throw new Error('Invalid token payload');
  }
  return payload as TokenPayload;
};

export const verifyAccessToken = (token: string) => verify(token, config.jwt.accessSecret);

export const verifyRefreshToken = (token: string) => verify(token, config.jwt.refreshSecret);

// Refresh tokens are stored hashed, so a database leak does not expose usable tokens.
export const hashToken = (token: string): string =>
  crypto.createHash('sha256').update(token).digest('hex');
