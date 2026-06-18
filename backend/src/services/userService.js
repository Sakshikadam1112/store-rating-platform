const bcrypt = require('bcrypt');
const { query } = require('../models/queryHelpers');

/**
 * Get paginated users with optional search and sorting
 * Queries:
 * - COUNT: SELECT COUNT(*) as total FROM users WHERE ...
 * - SELECT: SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE ... ORDER BY ... LIMIT ? OFFSET ?
 */
async function getUsers({ page = 1, limit = 10, search, role, sortBy = 'created_at', sortOrder = 'desc' } = {}) {
  const allowedSort = ['name', 'email', 'created_at'];
  if (!allowedSort.includes(sortBy)) sortBy = 'created_at';
  sortOrder = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE 1=1';
  if (search) {
    where += ' AND (name LIKE ? OR email LIKE ? OR address LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }
  if (role) {
    where += ' AND role = ?';
    params.push(role);
  }

  const countSql = `SELECT COUNT(*) as total FROM users ${where}`;
  const rowsSql = `SELECT id, name, email, role, address, created_at, updated_at FROM users ${where} ORDER BY ${sortBy} ${sortOrder} LIMIT ? OFFSET ?`;

  const countRes = await query(countSql, params);
  const total = countRes[0] ? countRes[0].total : 0;

  const rows = await query(rowsSql, [...params, parseInt(limit, 10), parseInt(offset, 10)]);
  return { rows, total };
}

async function getUserById(id) {
  const rows = await query('SELECT id, name, email, role, address, created_at, updated_at FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

async function createUser({ name, email, password, address, role = 'user' }) {
  const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }
  const hash = await bcrypt.hash(password, 12);
  const result = await query(
    'INSERT INTO users (name, email, password, role, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
    [name, email, hash, role, address || null]
  );
  const insertId = result.insertId;
  return getUserById(insertId);
}

async function updateUserRole(id, role) {
  await query('UPDATE users SET role = ?, updated_at = NOW() WHERE id = ?', [role, id]);
  return getUserById(id);
}

async function updateProfile(userId, { name, address }) {
  await query('UPDATE users SET name = COALESCE(?, name), address = COALESCE(?, address), updated_at = NOW() WHERE id = ?', [name || null, address || null, userId]);
  return getUserById(userId);
}

async function changePassword(userId, currentPassword, newPassword) {
  const rows = await query('SELECT password FROM users WHERE id = ?', [userId]);
  if (!rows.length) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  const hash = rows[0].password;
  const ok = await bcrypt.compare(currentPassword, hash);
  if (!ok) {
    const err = new Error('Current password is incorrect');
    err.status = 400;
    throw err;
  }
  const newHash = await bcrypt.hash(newPassword, 12);
  await query('UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?', [newHash, userId]);
  return true;
}

async function deleteUser(id) {
  // Hard delete for now
  await query('DELETE FROM users WHERE id = ?', [id]);
  return true;
}

module.exports = { getUsers, getUserById, updateProfile, changePassword, deleteUser };
