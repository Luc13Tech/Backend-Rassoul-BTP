/**
 * Secours : réinitialise le mot de passe du super-administrateur défini dans
 * SUPERADMIN_EMAIL avec la valeur de SUPERADMIN_PASSWORD (`npm run reset-superadmin`).
 * Le compte est réactivé, déverrouillé et devra changer son mot de passe.
 */
import mongoose from 'mongoose';
import { env, assertEnv } from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { Admin } from '../src/models/index.js';

try {
  assertEnv();
  const { email, name, password } = env.superAdmin;
  if (!email || password.length < 12) throw new Error('SUPERADMIN_EMAIL et SUPERADMIN_PASSWORD (12 caractères min.) sont requis.');
  await connectDB();
  let admin = await Admin.findOne({ email });
  if (!admin) admin = new Admin({ email, name });
  admin.role = 'superadmin';
  admin.active = true;
  admin.mustChangePassword = true;
  admin.failedLogins = 0;
  admin.lockUntil = undefined;
  admin.tokenVersion = (admin.tokenVersion || 0) + 1;
  await admin.setPassword(password);
  await admin.save();
  console.log(`[admin] Mot de passe réinitialisé pour ${email}.`);
} catch (err) {
  console.error('[admin] Échec :', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
