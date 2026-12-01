// Manual verification only: node scripts/test-connection.js
const pool = require('../src/config/db');

async function testConnection() {
  try {
    const { rows } = await pool.query('SELECT NOW()');
    console.log('Database connected. Server time:', rows[0].now);
  } catch (err) {
    console.error('Database connection failed:', err.message || err.code || err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testConnection();
