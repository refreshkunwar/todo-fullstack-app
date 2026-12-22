// src/middleware/requireAuth.js - only lets requests with a valid Bearer token through
const { verifyAccessToken } = require('../utils/tokens');

module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Please log in to continue' });
  }

  try {
    req.userId = verifyAccessToken(token).sub;
  } catch {
    return res.status(401).json({ error: 'Unauthorized', message: 'Your session is invalid or has expired' });
  }
  next();
};
