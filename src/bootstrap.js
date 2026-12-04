import { env } from './config/env.js';
import { Admin } from './models/index.js';
import { seedIfEmpty } from '../scripts/seedData.js';
import { runMigrations } from './migrations.js';

/** Crée le premier super-administrateur si aucun compte n'existe */
export async function ensureSuperAdmin() {
  if (await Admin.exists({})) return;
  const { email, name, password } = env.superAdmin;
  if (!email || !password) {
    console.warn('[admin] Aucun compte : définissez SUPERADMIN_EMAIL et SUPERADMIN_PASSWORD puis redémarrez.');
    return;
  }
  if (password.length < 12) {
    console.warn('[admin] SUPERADMIN_PASSWORD doit contenir au moins 12 caractères — compte non créé.');
    return;
  }
  const admin = new Admin({ name, email, role: 'superadmin', mustChangePassword: true });
  await admin.setPassword(password);
  await admin.save();
  console.log(`[admin] Super-administrateur créé : ${email} (mot de passe provisoire à changer)`);
}

export async function bootstrap() {
  await ensureSuperAdmin();
  if (env.seedOnStart) await seedIfEmpty();
  await runMigrations();
}
