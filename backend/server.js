// server.js - entry point: checks the settings, connects to MongoDB, starts Express
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const checkEnv = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

const PORT = process.env.PORT || 4000;

async function start() {
  checkEnv();
  await connectDB(process.env.MONGODB_URI);
  const server = app.listen(PORT, (err) => {
    if (err) {
      console.error('[server] Failed to start:', err.message);
      process.exit(1);
    }
    console.log(`[server] API listening on http://localhost:${server.address().port}`);
  });
}

start().catch((err) => {
  console.error('[server] Failed to start:', err.message);
  process.exit(1);
});
