import 'reflect-metadata';
import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1' || process.env.NODE_ENV === 'production' || !!databaseUrl;

const base = {
  type: 'postgres' as const,
  synchronize: false,
  logging: false,
  entities: [join(__dirname, '..', 'entities', '*.{ts,js}')],
  migrations: [join(__dirname, '..', 'migrations', '*.{ts,js}')],
  migrationsRun: false,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
};

export const AppDataSource = new DataSource(
  databaseUrl
    ? {
        ...base,
        url: databaseUrl,
      }
    : {
        ...base,
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 5432),
        username: process.env.DB_USERNAME || process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || process.env.DB_DATABASE || 'appointment_booking',
      },
);
