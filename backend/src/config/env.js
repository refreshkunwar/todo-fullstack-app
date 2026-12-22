// src/config/env.js - refuses to start when the token keys are missing or unsafe
module.exports = function checkEnv() {
  for (const name of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    const value = process.env[name];
    if (!value || value.length < 32) {
      throw new Error(`${name} is missing or too short. Run "npm run env" in the backend folder.`);
    }
  }
  if (process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different.');
  }
};
