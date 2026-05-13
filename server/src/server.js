import http from 'node:http';

import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { initSocket } from './sockets/index.js';

const bootstrap = async () => {
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = initSocket(httpServer);
  app.set('io', io);

  httpServer.listen(env.port, () => {
    logger.info(`Server running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
    logger.info(`API base: http://localhost:${env.port}/api/${env.apiVersion}`);
  });

  const shutdown = async (signal) => {
    logger.warn(`${signal} received, shutting down...`);
    httpServer.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled rejection: ${err}`);
  });
  process.on('uncaughtException', (err) => {
    logger.error(`Uncaught exception: ${err.message}`);
    process.exit(1);
  });
};

bootstrap();
