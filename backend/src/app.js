const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');

const app = express();


const allowedOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// `false` disables CORS when FRONTEND_ORIGIN is unset; never fall back to "*".
app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : false }));
app.use(express.json());

app.use('/api/auth', authRoutes);
// Guarded at the mount point so no application route can be added without authentication.
app.use('/api/applications', authMiddleware, applicationRoutes);

// Any request no route matched: answer in JSON like every other error, not Express's HTML page.
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
