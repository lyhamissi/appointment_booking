import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { AppDataSource } from './config/data-source';
import routes from './routes';
import { errorHandler, notFound } from './utils/api';
import { ensureDefaultAdmin } from './services/admin-bootstrap.service';

dotenv.config();

const app = express();
const corsOrigin = process.env.CORS_ORIGIN
  || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173');
const allowedOrigins = corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

const start = async () => {
  try {
    if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
      throw new Error('Database configuration missing. Set DATABASE_URL or DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME in backend/.env');
    }
    if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET must be configured in production');
    }
    if (process.env.NODE_ENV === 'production' && allowedOrigins.length === 0) {
      throw new Error('CORS_ORIGIN must be configured in production');
    }
    await AppDataSource.initialize();
    const shouldRunMigrations = process.env.RUN_MIGRATIONS === 'true'
      || (process.env.NODE_ENV !== 'production' && process.env.RUN_MIGRATIONS !== 'false');
    if (shouldRunMigrations) {
      await AppDataSource.runMigrations();
      console.log('Migrations applied');
    } else {
      console.log('Migrations skipped');
    }
    const adminResult = await ensureDefaultAdmin();
    console.log(`Admin bootstrap: ${adminResult}`);
    const port = Number(process.env.PORT || 5000);
    app.listen(port, '0.0.0.0', () => console.log(`Server listening on 0.0.0.0:${port}`));
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

start();
