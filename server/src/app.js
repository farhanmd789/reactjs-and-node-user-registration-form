const express = require('express');
const cors = require('cors');
const path = require('path');
const userRoutes = require('./routes/userRoutes');
const { getDBMode } = require('./config/db');
const { COUNTRIES_STATES, GENDERS, HOBBIES } = require('./constants/formOptions');

const app = express();

const allowedOrigins = (
  process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    databaseMode: getDBMode(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/options', (_req, res) => {
  res.json({
    countriesStates: COUNTRIES_STATES,
    genders: GENDERS,
    hobbies: HOBBIES,
  });
});

app.use('/api/users', userRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  });
});

module.exports = app;
