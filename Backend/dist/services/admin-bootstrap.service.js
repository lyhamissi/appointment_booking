"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureDefaultAdmin = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const data_source_1 = require("../config/data-source");
const Admin_1 = require("../entities/Admin");
const ensureDefaultAdmin = async () => {
    const repo = data_source_1.AppDataSource.getRepository(Admin_1.Admin);
    const existingCount = await repo.count();
    if (existingCount > 0)
        return 'exists';
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password)
        return 'skipped-no-env';
    const passwordHash = await bcryptjs_1.default.hash(password, 10);
    const admin = repo.create({
        email,
        passwordHash,
        name: process.env.ADMIN_NAME?.trim() || 'Administrator',
    });
    await repo.save(admin);
    return 'created';
};
exports.ensureDefaultAdmin = ensureDefaultAdmin;
