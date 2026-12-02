import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabase } from './db/prisma.js';

const app = createApp();

if (!process.env.VERCEL) {
  const server = app.listen(env.PORT, () => {
    console.log(`MetroMitra API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  async function shutdown(signal: string) {
    console.log(`Received ${signal}. Gracefully shutting down...`);
    server.closeAllConnections?.();
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

export default app;
