const mongoose = require('mongoose');

// Connects to MongoDB Atlas using the URI from server/.env
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('✖ MONGODB_URI is missing. Copy server/.env.example to server/.env and fill it in.');
    process.exit(1);
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`✔ MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error('✖ MongoDB connection failed:', err.message);
    console.error('  Check: 1) username/password in MONGODB_URI  2) Atlas Network Access allows your IP  3) internet connection');
    process.exit(1);
  }
  mongoose.connection.on('disconnected', () => console.warn('⚠ MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('✔ MongoDB reconnected'));
};

module.exports = connectDB;
