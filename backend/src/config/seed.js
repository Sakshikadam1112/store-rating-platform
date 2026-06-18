const bcrypt = require('bcrypt');
const { pool } = require('./db');

async function seed() {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('Seeding database...');

    // 1. Seed Users
    const [existingUsers] = await conn.query('SELECT id FROM users LIMIT 1');
    let adminId, ownerId, userId;

    if (existingUsers.length === 0) {
      console.log('No users found. Seeding default accounts...');
      
      const adminPass = await bcrypt.hash('Password123!', 12);
      const ownerPass = await bcrypt.hash('Password123!', 12);
      const userPass = await bcrypt.hash('Password123!', 12);

      // Names must be min 20 characters according to the criteria
      const [adminResult] = await conn.query(
        'INSERT INTO users (name, email, password, role, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        ['System Administrator Account', 'admin@example.com', adminPass, 'admin', 'Admin Headquarters Office']
      );
      adminId = adminResult.insertId;

      const [ownerResult] = await conn.query(
        'INSERT INTO users (name, email, password, role, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        ['Store Owner User Account', 'owner@example.com', ownerPass, 'owner', 'Owner Commercial Building']
      );
      ownerId = ownerResult.insertId;

      const [userResult] = await conn.query(
        'INSERT INTO users (name, email, password, role, address, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        ['Pooja Vilas Kadam Account', 'poo@gmail.com', userPass, 'user', 'Pune, Maharashtra, India']
      );
      userId = userResult.insertId;

      console.log('Users seeded successfully.');
    } else {
      console.log('Users table already has data. Skipping user seeding.');
      // Fetch existing user IDs for store assignment
      const [admins] = await conn.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
      const [owners] = await conn.query("SELECT id FROM users WHERE role = 'owner' LIMIT 1");
      const [users] = await conn.query("SELECT id FROM users WHERE role = 'user' LIMIT 1");
      adminId = admins[0]?.id;
      ownerId = owners[0]?.id;
      userId = users[0]?.id;
    }

    // 2. Seed Stores
    const [existingStores] = await conn.query('SELECT id FROM stores LIMIT 1');
    if (existingStores.length === 0 && ownerId) {
      console.log('No stores found. Seeding default stores...');

      await conn.query(
        'INSERT INTO stores (owner_id, name, email, address, average_rating, rating_count, created_at, updated_at) VALUES (?, ?, ?, ?, 0.0, 0, NOW(), NOW())',
        [ownerId, 'Metro Books Store Inc.', 'hello@metrobooks.com', '123 Market St, New York', 0.0, 0]
      );

      await conn.query(
        'INSERT INTO stores (owner_id, name, email, address, average_rating, rating_count, created_at, updated_at) VALUES (?, ?, ?, ?, 0.0, 0, NOW(), NOW())',
        [ownerId, 'River Cafe & Bistro Center', 'contact@rivercafe.com', '456 Riverside Ave, Boston', 0.0, 0]
      );

      console.log('Stores seeded successfully.');
    } else {
      console.log('Stores table already has data or no owner exists. Skipping store seeding.');
    }

    console.log('Seeding completed successfully!');
  } catch (err) {
    console.error('Seeding error:', err.message);
  } finally {
    if (conn) conn.release();
    pool.end();
  }
}

seed();
