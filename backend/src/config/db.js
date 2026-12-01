const path = require('path');
// Resolve .env from this file so it loads regardless of the working directory.
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const { Pool } = require('pg');

// The single shared pool: import this everywhere, never create another one.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase's pooler requires SSL
  max: 5, // free-tier connection cap: keep this small
});

// Without a listener, an idle-client error would crash the process.
pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client:', err.message);
});

module.exports = pool;
