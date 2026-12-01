const express = require('express');
const cors = require('cors');

const app = express();

// `false` disables CORS when FRONTEND_ORIGIN is unset; undefined would allow every origin.
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || false }));
app.use(express.json());

// Routers and the error handler are mounted here once they are implemented.

module.exports = app;
