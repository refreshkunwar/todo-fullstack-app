// src/routes/taskRoutes.js - maps HTTP verbs + paths to controller functions
const express = require('express');
const controller = require('../controllers/taskController');
const validateObjectId = require('../middleware/validateObjectId');
const { validateCreate, validateUpdate } = require('../middleware/validateTask');

const router = express.Router();

router
  .route('/')
  .get(controller.getAllTasks)                  // GET    /api/tasks
  .post(validateCreate, controller.createTask); // POST   /api/tasks

router
  .route('/:id')
  .all(validateObjectId)
  .get(controller.getTaskById)                          // GET    /api/tasks/:id
  .put(validateCreate, controller.replaceTask)          // PUT    /api/tasks/:id (full update)
  .patch(validateUpdate, controller.updateTask)         // PATCH  /api/tasks/:id (partial update)
  .delete(controller.deleteTask);                       // DELETE /api/tasks/:id

module.exports = router;
