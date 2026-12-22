// src/controllers/taskController.js - request handlers for the /api/tasks resource
// Every query includes the logged-in user's id, so nobody can reach another person's tasks.
// Express 5 forwards rejected promises to the error handler automatically.
const Task = require('../models/Task');

const owned = (req) => ({ _id: req.params.id, user: req.userId });

const notFound = (res, id) =>
  res.status(404).json({ error: 'Not Found', message: `Task with id "${id}" was not found` });

// POST /api/tasks
exports.createTask = async (req, res) => {
  const task = await Task.create({ ...req.body, user: req.userId });
  res.status(201).json(task);
};

// GET /api/tasks  (optional ?completed=true|false)
exports.getAllTasks = async (req, res) => {
  const filter = { user: req.userId };
  const { completed } = req.query;

  if (completed !== undefined) {
    if (completed !== 'true' && completed !== 'false') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Query parameter "completed" must be "true" or "false"',
      });
    }
    filter.isCompleted = completed === 'true';
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.status(200).json(tasks);
};

// GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
  const task = await Task.findOne(owned(req));
  if (!task) return notFound(res, req.params.id);
  res.status(200).json(task);
};

// PUT /api/tasks/:id  - replaces the editable fields of the task
exports.replaceTask = async (req, res) => {
  const replacement = {
    title: req.body.title,
    description: req.body.description ?? '',
    isCompleted: req.body.isCompleted ?? false,
    dueDate: req.body.dueDate ?? null,
  };
  const task = await Task.findOneAndUpdate(owned(req), replacement, {
    returnDocument: 'after', // return the updated document
    runValidators: true,
  });
  if (!task) return notFound(res, req.params.id);
  res.status(200).json(task);
};

// PATCH /api/tasks/:id - updates only the fields that were sent
exports.updateTask = async (req, res) => {
  const task = await Task.findOneAndUpdate(owned(req), req.body, {
    returnDocument: 'after', // return the updated document
    runValidators: true,
  });
  if (!task) return notFound(res, req.params.id);
  res.status(200).json(task);
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete(owned(req));
  if (!task) return notFound(res, req.params.id);
  res.status(204).send();
};
