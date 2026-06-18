const { query } = require('../models/queryHelpers');

/**
 * Upsert rating (one rating per user per store) and update store aggregates
 * SQL: INSERT INTO ratings (user_id, store_id, rating, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())
 *      ON DUPLICATE KEY UPDATE rating = VALUES(rating), updated_at = NOW()
 * Then: UPDATE stores SET rating_count = (SELECT COUNT(*) FROM ratings WHERE store_id=?), average_rating = IFNULL(ROUND((SELECT AVG(rating) FROM ratings WHERE store_id=?),1),0.0) WHERE id=?
 */
async function submitRating(userId, storeId, rating, comment = null) {
  await query(
    'INSERT INTO ratings (user_id, store_id, rating, comment, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), updated_at = NOW()',
    [userId, storeId, rating, comment]
  );
  await query('UPDATE stores SET rating_count = (SELECT COUNT(*) FROM ratings WHERE store_id = ?), average_rating = IFNULL(ROUND((SELECT AVG(rating) FROM ratings WHERE store_id = ?),1),0.0) WHERE id = ?', [storeId, storeId, storeId]);
}

async function getUserRatingForStore(userId, storeId) {
  const rows = await query('SELECT id, rating, comment, created_at, updated_at FROM ratings WHERE user_id = ? AND store_id = ?', [userId, storeId]);
  return rows[0] || null;
}

async function getRatingsByStore(storeId) {
  const rows = await query('SELECT r.id, r.user_id, u.name AS user_name, r.rating, r.comment, r.created_at FROM ratings r JOIN users u ON u.id = r.user_id WHERE r.store_id = ? ORDER BY r.created_at DESC', [storeId]);
  return rows;
}

async function getMyRatings(userId) {
  const rows = await query('SELECT r.id, r.store_id, s.name AS store_name, r.rating, r.comment, r.created_at FROM ratings r JOIN stores s ON s.id = r.store_id WHERE r.user_id = ? ORDER BY r.created_at DESC', [userId]);
  return rows;
}

module.exports = { submitRating, getUserRatingForStore, getRatingsByStore, getMyRatings };
