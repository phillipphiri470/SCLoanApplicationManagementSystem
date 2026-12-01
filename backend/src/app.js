const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// `false` disables CORS when FRONTEND_ORIGIN is unset; undefined would allow every origin.
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || false }));
app.use(express.json());

app.use('/api/auth', authRoutes);
// Guarded at the mount point so no application route can be added without authentication.
app.use('/api/applications', authMiddleware, applicationRoutes);

app.use(errorHandler);

module.exports = app;
