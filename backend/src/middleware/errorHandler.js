// src/middleware/errorHandler.js - global error handler (must have 4 arguments)
// Turns any thrown error into a clean JSON response and never leaks stack traces.
module.exports = (err, req, res, next) => {
  // Malformed JSON sent by the client
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Bad Request', message: 'Request body contains invalid JSON' });
  }

  // Mongoose schema validation that slipped past the middleware
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Bad Request', message: 'Validation failed', details });
  }

  // Unique index on User.email
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Conflict', message: 'An account with this email already exists' });
  }

  // Everything else: database outages, bugs, unexpected crashes
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.message);
  if (process.env.NODE_ENV === 'development') console.error(err.stack);

  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong on the server. Please try again later.',
  });
};
