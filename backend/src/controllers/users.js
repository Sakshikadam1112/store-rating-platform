const { query } = require('../models/queryHelpers');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res) => {
  const users = await query('SELECT id, name, email, role, address, created_at, updated_at FROM users');
  res.json({ success: true, data: users });
};

exports.me = async (req, res, next) => {
  const id = req.user.id;
  const rows = await query('SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE id = ?', [id]);
  if (!rows.length) return next(new ApiError(404, 'User not found'));
  res.json({ success: true, data: rows[0] });
};

exports.updateMe = async (req, res, next) => {
  const id = req.user.id;
  const { name, address } = req.body;
  await query('UPDATE users SET name = ?, address = ?, updated_at = NOW() WHERE id = ?', [name, address, id]);
  res.json({ success: true, message: 'Profile updated' });
};
