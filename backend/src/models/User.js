// src/models/User.js - Mongoose schema for an account
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false }, // left out of normal queries
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(doc, ret) {
        return { id: ret._id.toString(), name: ret.name, email: ret.email };
      },
    },
  }
);

module.exports = mongoose.model('User', userSchema);
