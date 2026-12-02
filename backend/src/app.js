const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Comma-separated allow-list, e.g. "https://app.vercel.app,http://localhost:5173".
// Browsers send origins without a trailing slash, so strip any that were pasted in.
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

app.use(errorHandler);

module.exports = app;
