const mysql = require('mysql2/promise');
const env = require('./env');

/**
 * Create a MySQL connection pool using mysql2/promise
 */
const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true,
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('MySQL connection OK');
  } catch (err) {
    console.error('MySQL connection failed:', err.message);
    throw err;
  }
}

module.exports = { pool, testConnection };
