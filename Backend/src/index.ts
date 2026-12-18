import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { AppDataSource } from './config/data-source';
import routes from './routes';
import { errorHandler, notFound } from './utils/api';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

const start = async () => {
  try {
    await AppDataSource.initialize();
    if (process.env.RUN_MIGRATIONS === 'true') await AppDataSource.runMigrations();
    const port = Number(process.env.PORT || 5000);
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

start();
