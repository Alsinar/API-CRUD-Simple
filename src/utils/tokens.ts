const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign({ sub: user.id }, jwtConfig.accessSecret, {
    expiresIn: jwtConfig.accessExpiresIn,
  });

// `jwtid` makes every refresh token unique, even when two are issued in the same second.
const signRefreshToken = (user) =>
  jwt.sign({ sub: user.id }, jwtConfig.refreshSecret, {
    expiresIn: jwtConfig.refreshExpiresIn,
    jwtid: crypto.randomUUID(),
  });

const verifyAccessToken = (token) => jwt.verify(token, jwtConfig.accessSecret);

const verifyRefreshToken = (token) => jwt.verify(token, jwtConfig.refreshSecret);

// Refresh tokens are stored hashed, so a database leak does not expose usable tokens.
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
};
