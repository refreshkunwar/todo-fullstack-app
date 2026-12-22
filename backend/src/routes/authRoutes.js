// src/routes/authRoutes.js - account endpoints
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const controller = require('../controllers/authController');
const { validateSignup, validateLogin } = require('../middleware/validateAuth');

const router = express.Router();

// Slows down password guessing: 20 failed attempts per address every 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too Many Requests', message: 'Too many attempts. Please wait a few minutes and try again.' },
});

router.post('/signup', limiter, validateSignup, controller.signup);
router.post('/login', limiter, validateLogin, controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);

module.exports = router;
