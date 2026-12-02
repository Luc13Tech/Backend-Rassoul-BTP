/**
 * Import manuel du contenu initial : `npm run seed`
 * Non destructif — seules les collections vides sont remplies.
 */
import mongoose from 'mongoose';
import { assertEnv } from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { ensureSuperAdmin } from '../src/bootstrap.js';
import { seedIfEmpty } from './seedData.js';

try {
  assertEnv();
  await connectDB();
  await ensureSuperAdmin();
  await seedIfEmpty();
} catch (err) {
  console.error('[seed] Échec :', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
