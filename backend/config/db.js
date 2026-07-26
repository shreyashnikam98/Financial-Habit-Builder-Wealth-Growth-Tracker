const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    let connUri = process.env.MONGODB_URI;

    if (!connUri || connUri === 'memory') {
      console.log('No MONGODB_URI provided or set to memory. Initializing MongoMemoryServer...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      connUri = mongoServer.getUri();
      console.log(`MongoMemoryServer started at: ${connUri}`);
    }

    const conn = await mongoose.connect(connUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Attempt memory server fallback on error
    try {
      console.log('Falling back to MongoMemoryServer...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const fallbackUri = mongoServer.getUri();
      await mongoose.connect(fallbackUri);
      console.log(`MongoMemoryServer connected successfully as fallback!`);
    } catch (fallbackErr) {
      console.error('Failed to initialize fallback MongoMemoryServer:', fallbackErr.message);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
