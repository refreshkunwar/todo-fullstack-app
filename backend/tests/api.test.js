// tests/api.test.js - runs the real app against a separate test database
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });

process.env.JWT_ACCESS_SECRET = 'a'.repeat(64);
process.env.JWT_REFRESH_SECRET = 'b'.repeat(64);

const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../src/app');

console.log = () => {}; // silence the request logger

let server;
let base;
const people = {};

async function call(method, url, { body, token, cookie } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(cookie && { Cookie: cookie }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null, cookie: res.headers.get('set-cookie') };
}

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017', { dbName: 'todo_fullstack_test' });
  await mongoose.connection.dropDatabase(); // only ever the test database named above
  await mongoose.model('User').init();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

test('signup validates input, creates the account and hides the password', async () => {
  const bad = await call('POST', '/auth/signup', { body: { name: '', email: 'x', password: '123' } });
  assert.equal(bad.status, 400);
  assert.equal(bad.data.details.length, 3);

  for (const who of ['ana', 'ben']) {
    const res = await call('POST', '/auth/signup', { body: { name: who, email: `${who}@example.com`, password: 'password123' } });
    assert.equal(res.status, 201);
    assert.deepEqual(Object.keys(res.data.user).sort(), ['email', 'id', 'name']);
    assert.match(res.cookie, /HttpOnly/);
    assert.match(res.cookie, /SameSite=Strict/);
    people[who] = { token: res.data.token, cookie: res.cookie.split(';')[0] };
  }

  const again = await call('POST', '/auth/signup', { body: { name: 'Ana', email: 'ANA@example.com', password: 'password123' } });
  assert.equal(again.status, 409);
});

test('login accepts the right password only', async () => {
  const login = (email, password) => call('POST', '/auth/login', { body: { email, password } });
  assert.equal((await login('ana@example.com', 'password123')).status, 200);
  assert.equal((await login('ana@example.com', 'wrong-password')).status, 401);
  assert.equal((await login('nobody@example.com', 'password123')).status, 401);
  assert.equal((await login({ $ne: null }, { $ne: null })).status, 400);
});

test('the refresh cookie restores a session', async () => {
  assert.equal((await call('POST', '/auth/refresh')).status, 204);
  assert.equal((await call('POST', '/auth/refresh', { cookie: 'refreshToken=junk' })).status, 401);
  const res = await call('POST', '/auth/refresh', { cookie: people.ana.cookie });
  assert.equal(res.status, 200);
  assert.equal(res.data.user.email, 'ana@example.com');
});

test('task routes reject missing, fake, expired and refresh tokens', async () => {
  const expired = jwt.sign({}, process.env.JWT_ACCESS_SECRET, { subject: 'x', expiresIn: -10 });
  const refresh = people.ana.cookie.split('=')[1];
  for (const token of [undefined, 'junk', expired, refresh]) {
    assert.equal((await call('GET', '/tasks', { token })).status, 401);
  }
});

test('a task can be created, read, updated and deleted', async () => {
  const { token } = people.ana;
  assert.equal((await call('POST', '/tasks', { token, body: { title: ' ' } })).status, 400);

  const made = await call('POST', '/tasks', { token, body: { title: ' Read ', description: 'Ch. 4', dueDate: '2027-01-15' } });
  assert.equal(made.status, 201);
  assert.equal(made.data.title, 'Read');
  assert.equal(made.data.isCompleted, false);
  assert.equal(made.data.user, undefined);
  const url = `/tasks/${made.data.id}`;

  assert.equal((await call('GET', '/tasks', { token })).data.length, 1);
  assert.equal((await call('PATCH', url, { token, body: { isCompleted: true } })).data.isCompleted, true);
  assert.equal((await call('PATCH', url, { token, body: { isCompleted: 'yes' } })).status, 400);
  assert.equal((await call('GET', '/tasks?completed=false', { token })).data.length, 0);
  assert.equal((await call('PUT', url, { token, body: { title: 'New' } })).data.dueDate, null);
  assert.equal((await call('DELETE', url, { token })).status, 204);
  assert.equal((await call('DELETE', url, { token })).status, 404);
});

test("one user cannot see or change another user's task", async () => {
  const made = await call('POST', '/tasks', { token: people.ana.token, body: { title: 'Private' } });
  const url = `/tasks/${made.data.id}`;
  const { token } = people.ben;

  assert.equal((await call('GET', '/tasks', { token })).data.length, 0);
  assert.equal((await call('GET', url, { token })).status, 404);
  assert.equal((await call('PATCH', url, { token, body: { title: 'Hacked' } })).status, 404);
  assert.equal((await call('PUT', url, { token, body: { title: 'Hacked' } })).status, 404);
  assert.equal((await call('DELETE', url, { token })).status, 404);
  assert.equal((await call('POST', '/tasks', { token, body: { title: 'x', user: 'someone' } })).status, 400);
});
