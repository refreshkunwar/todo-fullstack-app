// src/config/db.js - opens the Mongoose connection to MongoDB
const mongoose = require('mongoose');

async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
  }

  // Fail fast instead of waiting forever when the database is unreachable
  mongoose.set('bufferTimeoutMS', 3000);

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`[db] Connected to MongoDB database "${mongoose.connection.name}"`);

  mongoose.connection.on('disconnected', () => console.warn('[db] MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('[db] MongoDB reconnected'));
}

module.exports = connectDB;
