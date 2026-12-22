// src/middleware/notFound.js - catches requests to routes that do not exist
module.exports = (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
};
