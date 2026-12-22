// src/middleware/validateObjectId.js - rejects ids that are not valid MongoDB ObjectIds
const mongoose = require('mongoose');

module.exports = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `"${req.params.id}" is not a valid task id`,
    });
  }
  next();
};
