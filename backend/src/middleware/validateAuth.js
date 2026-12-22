// src/middleware/validateAuth.js - checks signup and login bodies before the controller runs
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything longer

const fail = (res, details) =>
  res.status(400).json({ error: 'Bad Request', message: 'Validation failed', details });

exports.validateSignup = (req, res, next) => {
  const { name, email, password } = req.body ?? {};
  const errors = [];

  if (typeof name !== 'string' || !name.trim()) errors.push('Name is required');
  else if (name.trim().length > 60) errors.push('Name cannot be longer than 60 characters');

  if (typeof email !== 'string' || !EMAIL.test(email.trim())) errors.push('Enter a valid email address');

  if (typeof password !== 'string' || password.length < 8) {
    errors.push('Password must be at least 8 characters');
  } else if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    errors.push('Password is too long');
  }

  if (errors.length) return fail(res, errors);
  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body ?? {};
  // Requiring strings also blocks query objects such as {"$ne": null}
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return fail(res, ['Email and password are required']);
  }
  next();
};
