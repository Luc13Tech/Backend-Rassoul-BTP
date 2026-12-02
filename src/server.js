import mongoose from 'mongoose';
import { env, assertEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { bootstrap } from './bootstrap.js';

async function start() {
  assertEnv();
  await connectDB();
  await bootstrap();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[api] RASSOUL BTP en écoute sur le port ${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[api] ${signal} reçu, arrêt propre…`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  console.error('[api] Démarrage impossible :', err.message);
  process.exit(1);
});
