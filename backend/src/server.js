// Load first: db.js populates process.env from .env, which app.js reads.
const pool = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set');
    process.exit(1);
  }

  try {
    await pool.query('SELECT 1');
    console.log('Database connected');
  } catch (err) {
    console.error('Database connection failed:', err.message || err.code || err);
    process.exit(1);
  }

  const server = app.listen(PORT, (err) => {
    // Express 5 passes listen errors (e.g. port in use) to this callback.
    if (err) {
      console.error('Server failed to start:', err.message);
      process.exit(1);
    }
    console.log(`Server listening on port ${server.address().port}`);
  });
}

start();
