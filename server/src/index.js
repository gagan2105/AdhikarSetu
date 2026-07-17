const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const mongoose = require('mongoose');
const pino = require('pino');

const logger = pino({
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
});

let server;

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  // Start Express Server
  server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`📖 API documentation available at http://localhost:${env.PORT}/api/docs`);
  });

  // Handle Unhandled Rejections and Uncaught Exceptions
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    gracefulShutdown();
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception thrown:', error);
    gracefulShutdown();
  });
};

const gracefulShutdown = () => {
  logger.info('Shutting down server gracefully...');
  
  if (server) {
    server.close(() => {
      logger.info('Closed out remaining active connections');
      
      mongoose.connection.close(false)
        .then(() => {
          logger.info('Mongoose connections closed.');
          process.exit(0);
        })
        .catch((err) => {
          logger.error(`Error closing Mongoose connection: ${err.message}`);
          process.exit(1);
        });
    });

    // Force close after 10s if connections persist
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

// System event listeners for graceful shutdown
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

startServer();
