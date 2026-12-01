// Manual, one-off script: node backend/scripts/seed-user.js
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const bcrypt = require('bcrypt');
const pool = require('../src/config/db.js');

// change before running if you want different credentials
const username = 'staff';
const plainPassword = 'speccredit2026';

const role = 'staff';

async function seedUser() {
  try {
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    const { rows } = await pool.query(
      `INSERT INTO users (username, password_hash, role)
       VALUES ($1, $2, $3)
       ON CONFLICT (username) DO NOTHING
       RETURNING id, username`,
      [username, passwordHash, role]
    );

    if (rows.length > 0) {
      console.log(`User created: ${rows[0].username} (id: ${rows[0].id})`);
    } else {
      console.log(`User "${username}" already exists. No changes made.`);
    }
  } catch (err) {
    console.error('Failed to seed user:', err.message || err.code || err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedUser();
