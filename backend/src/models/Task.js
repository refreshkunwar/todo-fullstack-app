// src/models/Task.js - Mongoose schema for a single to-do task
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // tasks are always looked up by owner
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be longer than 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    versionKey: false,
    toJSON: {
      // expose "id" instead of Mongo's "_id" and keep the owner private
      transform(doc, ret) {
        const { _id, user, ...rest } = ret;
        return { id: _id.toString(), ...rest };
      },
    },
  }
);

module.exports = mongoose.model('Task', taskSchema);
