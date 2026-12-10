const mongoose = require('mongoose');

async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || !uri.trim()) {
    throw new Error(
      'MONGO_URI is not set. Add your MongoDB Atlas connection string to server/.env.'
    );
  }

  if (uri.includes('<db_password>') || uri.includes('<password>')) {
    throw new Error(
      'Replace <db_password> in server/.env with your actual MongoDB Atlas password.'
    );
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri.trim());
  console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
