const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { config } = require('../config/env');
const { db } = require('../config/db');
const HttpError = require('../utils/httpError');
const { ROLES } = require('../utils/constants');
const { assertNonEmptyString, assertValidEmail, assertOptionalString } = require('../middleware/validate');

function sanitizeUser(user) {
  return { id: user.id, full_name: user.full_name, email: user.email, role: user.role,
    department: user.department, phone: user.phone, team_id: user.team_id,
    team_name: user.team_name || null, team_code: user.team_code || null, created_at: user.created_at };
}
function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, email: user.email }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}
function getUserWithTeam(where, value) {
  return db.prepare(`SELECT u.*, t.name AS team_name, t.code AS team_code
    FROM users u LEFT JOIN teams t ON t.id = u.team_id WHERE ${where} = ?`).get(value);
}

async function registerUser(payload) {
  const fullName = assertNonEmptyString(payload.full_name, 'Full name', 120);
  const email = assertValidEmail(payload.email, 'Email');
  const password = assertNonEmptyString(payload.password, 'Password', 100);
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters long.');
  const department = assertOptionalString(payload.department, 'Department', 120);
  const phone = assertOptionalString(payload.phone, 'Phone', 30);
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) throw new HttpError(409, 'An account with this email address already exists.');
  const passwordHash = await bcrypt.hash(password, 10);
  let result;
  try {
    result = db.prepare(`INSERT INTO users (full_name, email, password_hash, role, department, phone)
      VALUES (?, ?, ?, ?, ?, ?)`).run(fullName, email, passwordHash, ROLES.USER, department, phone);
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') throw new HttpError(409, 'An account with this email address already exists.');
    throw error;
  }
  const user = sanitizeUser(getUserWithTeam('u.id', result.lastInsertRowid));
  return { user, token: signAccessToken(user) };
}
async function loginUser(payload) {
  const email = assertValidEmail(payload.email, 'Email');
  const password = assertNonEmptyString(payload.password, 'Password', 100);
  const account = getUserWithTeam('u.email', email);
  if (!account) throw new HttpError(401, 'Invalid email or password.');
  if (!account.is_active) throw new HttpError(403, 'This account has been deactivated. Contact the department administrator.');
  if (!await bcrypt.compare(password, account.password_hash)) throw new HttpError(401, 'Invalid email or password.');
  const user = sanitizeUser(account);
  return { user, token: signAccessToken(user) };
}
function getCurrentUser(userId) {
  const user = getUserWithTeam('u.id', userId);
  if (!user) throw new HttpError(404, 'User not found.');
  return sanitizeUser(user);
}
module.exports = { registerUser, loginUser, getCurrentUser };
