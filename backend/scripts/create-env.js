// scripts/create-env.js - copies .env.example to .env and fills in two random JWT keys
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const target = path.join(root, '.env');

if (fs.existsSync(target)) {
  console.log('[env] backend/.env already exists, nothing changed');
} else {
  const newKey = () => crypto.randomBytes(48).toString('hex');
  const contents = fs
    .readFileSync(path.join(root, '.env.example'), 'utf8')
    .replace(/^JWT_ACCESS_SECRET=.*$/m, `JWT_ACCESS_SECRET=${newKey()}`)
    .replace(/^JWT_REFRESH_SECRET=.*$/m, `JWT_REFRESH_SECRET=${newKey()}`);
  fs.writeFileSync(target, contents);
  console.log('[env] Created backend/.env with new random JWT keys');
}
