/**
 * Query helpers - simple wrapper for parameterized queries
 */
const { pool } = require('../config/db');

/**
 * Run a query with named placeholders or positional params
 * @param {string} sql
 * @param {object|array} params
 */
async function query(sql, params = {}) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

module.exports = { query };
