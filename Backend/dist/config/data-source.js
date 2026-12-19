"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = require("path");
dotenv_1.default.config();
const databaseUrl = process.env.DATABASE_URL;
const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1' || process.env.NODE_ENV === 'production' || !!databaseUrl;
const base = {
    type: 'postgres',
    synchronize: false,
    logging: false,
    entities: [(0, path_1.join)(__dirname, '..', 'entities', '*.{ts,js}')],
    migrations: [(0, path_1.join)(__dirname, '..', 'migrations', '*.{ts,js}')],
    migrationsRun: false,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
};
exports.AppDataSource = new typeorm_1.DataSource(databaseUrl
    ? {
        ...base,
        url: databaseUrl,
    }
    : {
        ...base,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        username: process.env.DB_USERNAME || process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || process.env.DB_DATABASE || 'appointment_booking',
    });
