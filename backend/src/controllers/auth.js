const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const env = require('../config/env');
const { query } = require('../models/queryHelpers');
const ApiError = require('../utils/ApiError');

const SALT_ROUNDS = 10;

/**
 * Auth controller
 */
exports.register = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return next(new ApiError(400, errors.array().map(e => e.msg).join(', ')));

  const { name, email, password } = req.body;
  const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) return next(new ApiError(409, 'Email already registered'));

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  const result = await query('INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())', [name, email, hash, 'user']);
  const userId = result.insertId;
  res.status(201).json({ success: true, message: 'Registered', data: { id: userId, email } });
};

/**
 * Login
 */
exports.login = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return next(new ApiError(400, errors.array().map(e => e.msg).join(', ')));

  const { email, password } = req.body;
  const rows = await query('SELECT id, password, role FROM users WHERE email = ?', [email]);
  if (!rows.length) return next(new ApiError(401, 'Invalid credentials'));
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return next(new ApiError(401, 'Invalid credentials'));

  const payload = { sub: user.id, role: user.role, email };
  const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

  // set httpOnly cookie
  res.cookie('token', token, { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax' });
  return res.json({ success: true, message: 'Logged in', data: { token } });
};
