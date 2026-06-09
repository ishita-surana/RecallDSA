const mongoose = require('mongoose');

const RETRY_INTERVAL = 5000;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  const attempt = async () => {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
      console.error(`❌ MongoDB connection failed: ${error.message}`);
      console.log(`🔄 Retrying in ${RETRY_INTERVAL / 1000}s...`);
      setTimeout(attempt, RETRY_INTERVAL);
    }
  };
  await attempt();
};

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Will auto-reconnect...');
});

module.exports = connectDB;
