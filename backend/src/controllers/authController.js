// src/controllers/authController.js - signup, login, session refresh and logout
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const tokens = require('../utils/tokens');

const HASH_ROUNDS = 12;
// Compared against when the email is unknown, so both failures take about the same time
const DUMMY_HASH = bcrypt.hashSync('no-such-account', HASH_ROUNDS);

function sendSession(res, status, user) {
  tokens.setRefreshCookie(res, user._id);
  res.status(status).json({ token: tokens.signAccessToken(user._id), user });
}

// POST /api/auth/signup
exports.signup = async (req, res) => {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  const user = await User.create({ name, email, passwordHash }); // duplicate email -> 409
  sendSession(res, 201, user);
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(req.body.password, user ? user.passwordHash : DUMMY_HASH);

  if (!user || !matches) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Email or password is incorrect' });
  }
  sendSession(res, 200, user);
};

// POST /api/auth/refresh - swaps the HttpOnly cookie for a new access token
exports.refresh = async (req, res) => {
  const cookie = req.cookies[tokens.COOKIE_NAME];
  if (!cookie) return res.status(204).send(); // a visitor who is simply not logged in

  let userId;
  try {
    userId = tokens.verifyRefreshToken(cookie).sub;
  } catch {
    userId = null;
  }

  const user = userId && (await User.findById(userId));
  if (!user) {
    tokens.clearRefreshCookie(res);
    return res.status(401).json({ error: 'Unauthorized', message: 'Please log in again' });
  }
  sendSession(res, 200, user);
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  tokens.clearRefreshCookie(res);
  res.status(204).send();
};
