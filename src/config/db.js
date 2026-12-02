import mongoose from 'mongoose';
import { env } from './env.js';

// Les champs inconnus sont ignorés dans les filtres ; les opérateurs ($gt, $ne…)
// injectés par les clients sont retirés en amont par le middleware sanitizeRequest.
mongoose.set('strictQuery', true);

export async function connectDB() {
  await mongoose.connect(env.mongoUri, {
    // Nom de la base : MONGODB_DB si défini, sinon celui de l'URI (« test » par défaut chez Atlas)
    ...(process.env.MONGODB_DB ? { dbName: process.env.MONGODB_DB } : {}),
    serverSelectionTimeoutMS: 15000,
    maxPoolSize: 10,
  });
  console.log(`[db] MongoDB connecté (${mongoose.connection.name})`);
  return mongoose.connection;
}

export function dbState() {
  return ['déconnecté', 'connecté', 'connexion', 'déconnexion'][mongoose.connection.readyState] || 'inconnu';
}
