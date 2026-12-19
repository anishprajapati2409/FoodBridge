require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '100kb' }));

// Health check (no demo identity needed)
app.get('/api/health', (req, res) =>
  res.json({
    success: true,
    message: 'FoodBridge API is running',
    data: { db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' },
  })
);

app.use('/api/donations', require('./routes/donationRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB().then(() => app.listen(PORT, () => console.log(`✔ API listening on http://localhost:${PORT}`)));
}

module.exports = app;
