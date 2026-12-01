const pool = require('../config/db');

async function findByUsername(username) {
  const { rows } = await pool.query(
    'SELECT id, username, password_hash, role FROM users WHERE username = $1',
    [username]
  );
  return rows[0];
}

module.exports = { findByUsername };
