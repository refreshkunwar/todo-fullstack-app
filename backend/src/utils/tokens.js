// src/utils/tokens.js - creates and checks the two kinds of JSON Web Token
const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'refreshToken';
const ALGORITHM = 'HS256';
const refreshDays = () => Number(process.env.JWT_REFRESH_DAYS) || 7;

// Short-lived token the browser keeps in memory and sends as "Authorization: Bearer <token>"
exports.signAccessToken = (userId) =>
  jwt.sign({}, process.env.JWT_ACCESS_SECRET, {
    subject: String(userId),
    algorithm: ALGORITHM,
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  });

exports.verifyAccessToken = (token) =>
  jwt.verify(token, process.env.JWT_ACCESS_SECRET, { algorithms: [ALGORITHM] });

exports.verifyRefreshToken = (token) =>
  jwt.verify(token, process.env.JWT_REFRESH_SECRET, { algorithms: [ALGORITHM] });

// Longer-lived token stored in a cookie that JavaScript cannot read
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth',
});

exports.setRefreshCookie = (res, userId) => {
  const token = jwt.sign({}, process.env.JWT_REFRESH_SECRET, {
    subject: String(userId),
    algorithm: ALGORITHM,
    expiresIn: `${refreshDays()}d`,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: refreshDays() * 24 * 60 * 60 * 1000 });
};

exports.clearRefreshCookie = (res) => res.clearCookie(COOKIE_NAME, cookieOptions());
exports.COOKIE_NAME = COOKIE_NAME;
