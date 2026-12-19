"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const data_source_1 = require("../config/data-source");
const Admin_1 = require("../entities/Admin");
const api_1 = require("../utils/api");
const secret = () => {
    const value = process.env.JWT_SECRET;
    if (!value)
        throw new Error('JWT_SECRET must be configured');
    return value;
};
exports.authService = {
    async login(email, password) {
        const admin = await data_source_1.AppDataSource.getRepository(Admin_1.Admin).findOne({ where: { email } });
        if (!admin || !(await bcryptjs_1.default.compare(password, admin.passwordHash))) {
            throw new api_1.AppError(401, 'Invalid email or password');
        }
        const options = { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') };
        const token = jsonwebtoken_1.default.sign({ sub: admin.id, email: admin.email, role: 'ADMIN' }, secret(), options);
        return { token, admin: { id: admin.id, name: admin.name, email: admin.email } };
    },
    verify(token) {
        try {
            return jsonwebtoken_1.default.verify(token, secret());
        }
        catch {
            throw new api_1.AppError(401, 'Invalid or expired token');
        }
    },
};
