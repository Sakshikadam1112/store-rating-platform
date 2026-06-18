const { query } = require('../models/queryHelpers');

/**
 * Create a store
 * SQL: INSERT INTO stores (owner_id, name, email, address, average_rating, rating_count, created_at, updated_at) VALUES (?, ?, ?, ?, 0.0, 0, NOW(), NOW())
 */
async function createStore({ owner_id, name, email, address }) {
  const res = await query('INSERT INTO stores (owner_id, name, email, address, average_rating, rating_count, created_at, updated_at) VALUES (?, ?, ?, ?, 0.0, 0, NOW(), NOW())', [owner_id || null, name, email || null, address || null]);
  return { id: res.insertId };
}

/**
 * Get stores with optional filters, search, sorting and pagination.
 * Returns { rows, total }
 */
async function getStores({ search, minRating, maxRating, sortBy = 'created_at', sortOrder = 'desc', page = 1, limit = 10 } = {}) {
  const allowedSort = { name: 's.name', rating: 'avg_rating', created_at: 's.created_at' };
  const orderColumn = allowedSort[sortBy] || 's.created_at';
  const orderDir = ('' + sortOrder).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const offset = (page - 1) * limit;

  const params = [];
  let where = 'WHERE 1=1';
  if (search) {
    where += ' AND (s.name LIKE ? OR s.address LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  // Build having filters for aggregate
  const having = [];
  if (typeof minRating !== 'undefined') {
    having.push('avg_rating >= ?');
    params.push(minRating);
  }
  if (typeof maxRating !== 'undefined') {
    having.push('avg_rating <= ?');
    params.push(maxRating);
  }

  // Main query with aggregates
  const sql = `
    SELECT s.id, s.owner_id, s.name, s.email, s.address,
           IFNULL(ROUND(AVG(r.rating),1), 0.0) AS avg_rating,
           COUNT(r.id) AS rating_count,
           s.created_at, s.updated_at
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    ${where}
    GROUP BY s.id
    ${having.length ? 'HAVING ' + having.join(' AND ') : ''}
    ORDER BY ${orderColumn} ${orderDir}
    LIMIT ? OFFSET ?
  `;

  const rows = await query(sql, [...params, parseInt(limit, 10), parseInt(offset, 10)]);

  // total count query
  const countSql = `
    SELECT COUNT(*) AS total FROM (
      SELECT s.id
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      ${where}
      GROUP BY s.id
      ${having.length ? 'HAVING ' + having.join(' AND ') : ''}
    ) t
  `;
  const countRes = await query(countSql, params);
  const total = countRes[0] ? countRes[0].total : 0;

  return { rows, total };
}

/**
 * Get single store by id with owner info and optionally user's rating
 */
async function getStoreById(id, userId = null) {
  const storeSql = `
    SELECT s.id, s.owner_id, s.name, s.email, s.address,
           IFNULL(ROUND(AVG(r.rating),1), 0.0) AS avg_rating,
           COUNT(r.id) AS rating_count,
           s.created_at, s.updated_at,
           u.id AS owner_user_id, u.name AS owner_name, u.email AS owner_email
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    LEFT JOIN users u ON u.id = s.owner_id
    WHERE s.id = ?
    GROUP BY s.id
  `;
  const rows = await query(storeSql, [id]);
  const store = rows[0] || null;
  if (!store) return null;
  if (userId) {
    const ur = await query('SELECT id, rating, created_at, updated_at FROM ratings WHERE user_id = ? AND store_id = ?', [userId, id]);
    store.my_rating = ur[0] || null;
  }
  return store;
}

/**
 * Update store dynamically
 */
async function updateStore(id, data) {
  const allowed = ['name', 'email', 'address', 'owner_id'];
  const sets = [];
  const params = [];
  allowed.forEach((col) => {
    if (Object.prototype.hasOwnProperty.call(data, col)) {
      sets.push(`${col} = ?`);
      params.push(data[col]);
    }
  });
  if (!sets.length) return null;
  params.push(id);
  const sql = `UPDATE stores SET ${sets.join(', ')}, updated_at = NOW() WHERE id = ?`;
  await query(sql, params);
  return getStoreById(id);
}

async function deleteStore(id) {
  await query('DELETE FROM stores WHERE id = ?', [id]);
  return true;
}

async function getStoresByOwner(ownerId) {
  const sql = `
    SELECT s.id, s.owner_id, s.name, s.email, s.address,
           IFNULL(ROUND(AVG(r.rating),1), 0.0) AS avg_rating,
           COUNT(r.id) AS rating_count,
           s.created_at, s.updated_at
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    WHERE s.owner_id = ?
    GROUP BY s.id
    ORDER BY s.created_at DESC
  `;
  const rows = await query(sql, [ownerId]);
  return rows;
}

module.exports = { createStore, getStores, getStoreById, updateStore, deleteStore, getStoresByOwner };
