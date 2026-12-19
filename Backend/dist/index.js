"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const data_source_1 = require("./config/data-source");
const routes_1 = __importDefault(require("./routes"));
const api_1 = require("./utils/api");
const admin_bootstrap_service_1 = require("./services/admin-bootstrap.service");
dotenv_1.default.config();
const app = (0, express_1.default)();
const corsOrigin = process.env.CORS_ORIGIN
    || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173');
const allowedOrigins = corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
app.use((0, cors_1.default)({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins, credentials: true }));
app.use(express_1.default.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
app.use('/api', routes_1.default);
app.use(api_1.notFound);
app.use(api_1.errorHandler);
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
        await data_source_1.AppDataSource.initialize();
        const shouldRunMigrations = process.env.RUN_MIGRATIONS === 'true'
            || (process.env.NODE_ENV !== 'production' && process.env.RUN_MIGRATIONS !== 'false');
        if (shouldRunMigrations) {
            await data_source_1.AppDataSource.runMigrations();
            console.log('Migrations applied');
        }
        else {
            console.log('Migrations skipped');
        }
        const adminResult = await (0, admin_bootstrap_service_1.ensureDefaultAdmin)();
        console.log(`Admin bootstrap: ${adminResult}`);
        const port = Number(process.env.PORT || 5000);
        app.listen(port, '0.0.0.0', () => console.log(`Server listening on 0.0.0.0:${port}`));
    }
    catch (error) {
        console.error('Failed to start server', error);
        process.exit(1);
    }
};
start();
