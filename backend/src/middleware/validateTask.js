// src/middleware/validateTask.js - checks request bodies before they reach the database
const ALLOWED_FIELDS = ['title', 'description', 'isCompleted', 'dueDate'];

function checkFields(body, { requireTitle }) {
  const errors = [];

  if (body === undefined || body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  const unknown = Object.keys(body).filter((key) => !ALLOWED_FIELDS.includes(key));
  if (unknown.length) errors.push(`Unknown field(s): ${unknown.join(', ')}`);

  if (requireTitle || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim() === '') {
      errors.push('title is required and must be a non-empty string');
    } else if (body.title.trim().length > 100) {
      errors.push('title cannot be longer than 100 characters');
    }
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('description must be a string');
  }

  if (body.isCompleted !== undefined && typeof body.isCompleted !== 'boolean') {
    errors.push('isCompleted must be true or false');
  }

  if (body.dueDate !== undefined && body.dueDate !== null) {
    const date = new Date(body.dueDate);
    if (typeof body.dueDate !== 'string' || Number.isNaN(date.getTime())) {
      errors.push('dueDate must be a valid date string (e.g. 2026-12-31)');
    }
  }

  return errors;
}

function respond(errors, res, next) {
  if (errors.length) {
    return res.status(400).json({ error: 'Bad Request', message: 'Validation failed', details: errors });
  }
  next();
}

// POST and PUT: a complete task with a title
exports.validateCreate = (req, res, next) =>
  respond(checkFields(req.body, { requireTitle: true }), res, next);

// PATCH: any subset of fields, but at least one
exports.validateUpdate = (req, res, next) => {
  const errors = checkFields(req.body, { requireTitle: false });
  if (!errors.length && Object.keys(req.body).length === 0) {
    errors.push('Provide at least one field to update');
  }
  respond(errors, res, next);
};
