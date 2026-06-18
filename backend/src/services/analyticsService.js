const { query } = require('../models/queryHelpers');

/**
 * Get dashboard stats for admin
 */
async function getDashboardStats() {
  const results = {};

  // Total users by role
  const usersByRole = await query("SELECT role, COUNT(*) as count FROM users GROUP BY role");
  results.usersByRole = usersByRole;

  // Total stores
  const storesCount = await query('SELECT COUNT(*) as total FROM stores');
  results.totalStores = storesCount[0] ? storesCount[0].total : 0;

  // Total ratings
  const ratingsCount = await query('SELECT COUNT(*) as total FROM ratings');
  results.totalRatings = ratingsCount[0] ? ratingsCount[0].total : 0;

  // Average rating across all stores
  const avgAll = await query('SELECT IFNULL(ROUND(AVG(rating),2),0) as avg_rating FROM ratings');
  results.averageRating = avgAll[0] ? avgAll[0].avg_rating : 0;

  // Top 5 rated stores
  const topStores = await query(`SELECT s.id, s.name, IFNULL(ROUND(AVG(r.rating),1),0) as avg_rating, COUNT(r.id) as rating_count
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    GROUP BY s.id
    HAVING rating_count > 0
    ORDER BY avg_rating DESC, rating_count DESC
    LIMIT 5`);
  results.topStores = topStores;

  // Recent 10 ratings
  const recentRatings = await query(`SELECT r.id, s.name as store_name, u.name as user_name, r.rating, r.created_at
    FROM ratings r
    JOIN stores s ON s.id = r.store_id
    JOIN users u ON u.id = r.user_id
    ORDER BY r.created_at DESC
    LIMIT 10`);
  results.recentRatings = recentRatings;

  // Ratings distribution
  const distribution = await query(`SELECT rating, COUNT(*) as count FROM ratings GROUP BY rating ORDER BY rating`);
  results.distribution = distribution;

  return results;
}

module.exports = { getDashboardStats };
