import mongoose from 'mongoose';
import { config } from './config/env';
import { logger } from './config/logger';
import app from './app';

const start = async () => {
  await mongoose.connect(config.mongoUri);
  logger.info('Connected to the database');

  const server = app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} (docs at /docs)`);
  });

  // Finish in-flight requests and close the database connection on shutdown
  const shutdown = (signal: string) => {
    logger.info(`${signal} received, shutting down`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start the server');
  process.exit(1);
});
