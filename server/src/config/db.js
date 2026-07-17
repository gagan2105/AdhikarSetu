const mongoose = require('mongoose');
const env = require('./env');
const pino = require('pino');

// Logger for DB connection events
const logger = pino({
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
});

let mongoMemoryServer; // Will hold the in‑memory server instance in test mode

let connectionAttempts = 0;
const MAX_ATTEMPTS = 5;
const RETRY_INTERVAL_MS = 5000;

const connectDB = async () => {
  // If we are in a test environment, ensure the in‑memory server is created lazily
  if (process.env.NODE_ENV === 'test' && !mongoMemoryServer) {
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create();
    } catch (e) {
      logger.error('Failed to start mongodb-memory-server for tests: ' + e.message);
      throw e;
    }
  }

  const options = {
    autoIndex: true,
    useNewUrlParser: true,
    useUnifiedTopology: true,
  };

  try {
    connectionAttempts++;
    logger.info(`Connecting to MongoDB (Attempt ${connectionAttempts}/${MAX_ATTEMPTS})...`);
    const uri =
      process.env.NODE_ENV === 'test' && mongoMemoryServer
        ? await mongoMemoryServer.getUri()
        : env.MONGODB_URI;
    await mongoose.connect(uri, options);
    logger.info('✅ MongoDB connected successfully');
    connectionAttempts = 0; // reset on success
  } catch (error) {
    logger.error(`❌ MongoDB connection error: ${error.message}`);
    if (connectionAttempts < MAX_ATTEMPTS) {
      logger.info(`Retrying connection in ${RETRY_INTERVAL_MS / 1000}s...`);
      setTimeout(connectDB, RETRY_INTERVAL_MS);
    } else {
      logger.error('❌ Max connection attempts reached. MongoDB connection failed.');
      process.exit(1);
    }
  }
};

// Monitor connection events
mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB connection lost. Retrying...');
});

mongoose.connection.on('error', (err) => {
  logger.error(`MongoDB connection error event: ${err.message}`);
});

module.exports = connectDB;
