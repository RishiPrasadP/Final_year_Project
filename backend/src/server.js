import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env, validateEnvironment } from './config/environment.js';

async function startServer() {
  validateEnvironment();
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`NyayaSetu Express backend listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Closing server...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start NyayaSetu Express backend:', err.message);
  process.exit(1);
});
