import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { allowedOrigins, env } from './config/env.js';
import { dbState } from './config/db.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import { apiLimiter } from './middleware/rateLimits.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import publicRoutes from './routes/public.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin/index.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Visiteur → Vercel (relais /api) → Render → API : l'IP réelle sert aux limites de requêtes
  app.set('trust proxy', env.trustProxy);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
    })
  );
  app.use(
    cors({
      origin(origin, cb) {
        // Requêtes sans Origin (navigation directe, robots, sitemap) : autorisées, sans cookie
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'X-Requested-With', 'Authorization'],
      maxAge: 86400,
    })
  );
  app.use(compression());
  // inflate: false — refuse les corps compressés (aucun besoin ici, protège contre les DoS de décompression)
  app.use(express.json({ limit: '1mb', inflate: false }));
  app.use(cookieParser());
  app.use(sanitizeRequest);

  app.get('/', (_req, res) => res.json({ name: 'API RASSOUL BTP Services', status: 'ok' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok', db: dbState(), time: new Date().toISOString() }));

  app.use('/api', apiLimiter);
  app.use('/api/public', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
