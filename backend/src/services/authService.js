const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { query } = require('../models/queryHelpers');

function buildTokenPayload(user) {
  return {
    sub: user.id,
    role: user.role,
    email: user.email,
  };
}

function generateAccessToken(user) {
  return jwt.sign(buildTokenPayload(user), env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

function generateRefreshToken(user) {
  return jwt.sign({ ...buildTokenPayload(user), type: 'refresh' }, env.JWT_SECRET, { expiresIn: env.REFRESH_TOKEN_EXPIRES_IN });
}

function verifyRefreshToken(token) {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (decoded.type !== 'refresh') {
    const error = new Error('Invalid refresh token');
    error.status = 401;
    throw error;
  }
  return decoded;
}

/**
 * Register a new user
 * SQL:
 * SELECT id FROM users WHERE email = ?
 * INSERT INTO users (name, email, password, role, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())
 * SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE id = ?
 */
async function register({ name, email, password, address }) {
  const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }
  const hash = await bcrypt.hash(password, 12);
  const result = await query(
    'INSERT INTO users (name, email, password, role, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
    [name, email, hash, 'user', address || null]
  );
  const insertId = result.insertId;
  const rows = await query('SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE id = ?', [insertId]);
  const user = rows[0];
  const token = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  return { user, token, refreshToken };
}

/**
 * Login a user and return token + user
 * SQL: SELECT id, name, email, password, role FROM users WHERE email = ?
 */
async function login(email, password) {
  const rows = await query('SELECT id, name, email, password, role FROM users WHERE email = ?', [email]);
  if (!rows.length) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }
  const payload = { id: user.id, role: user.role, email: user.email };
  const token = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  // remove password before returning
  delete user.password;
  return { token, refreshToken, user };
}

async function refreshToken(token) {
  try {
    const decoded = verifyRefreshToken(token);
    const payload = { id: decoded.sub, role: decoded.role, email: decoded.email };
    return generateAccessToken(payload);
  } catch (err) {
    const error = new Error('Invalid or expired refresh token');
    error.status = 401;
    throw error;
  }
}

/**
 * Get user by id (exclude password)
 * SQL: SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE id = ?
 */
async function getMe(id) {
  const rows = await query('SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

module.exports = { register, login, getMe, refreshToken };
