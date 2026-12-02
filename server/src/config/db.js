const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

let memoryServer = null;
let dbMode = 'unconnected';

function maskMongoUri(uri) {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
}

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/user_registration_db';
  const allowMemoryFallback = process.env.MONGO_FALLBACK_MEMORY === 'true';

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    dbMode = 'external';
    console.log(`MongoDB connected: ${maskMongoUri(mongoUri)}`);
    return dbMode;
  } catch (err) {
    if (!allowMemoryFallback) {
      throw err;
    }

    console.warn(`Local/external MongoDB unavailable (${err.message}). Starting embedded MongoDB fallback...`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = path.resolve(__dirname, '../../.mongo-data');
    fs.mkdirSync(dbPath, { recursive: true });

    try {
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbPath,
          storageEngine: 'wiredTiger',
          launchTimeout: 30000,
        },
      });
    } catch (persistErr) {
      console.warn(`Persistent embedded MongoDB failed (${persistErr.message}), falling back to in-memory storage.`);
      memoryServer = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 30000,
        },
      });
    }

    const memUri = memoryServer.getUri('user_registration_db');
    await mongoose.connect(memUri);
    dbMode = 'embedded';
    console.log(`Embedded MongoDB connected: ${memUri}`);
    return dbMode;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

function getDBMode() {
  return dbMode;
}

module.exports = {
  connectDB,
  disconnectDB,
  getDBMode,
};
