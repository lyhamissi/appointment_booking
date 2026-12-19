"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.protect = void 0;
const auth_service_1 = require("../services/auth.service");
const api_1 = require("../utils/api");
const protect = (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer '))
        return next(new api_1.AppError(401, 'Authentication required'));
    try {
        const payload = auth_service_1.authService.verify(header.slice(7));
        req.admin = { id: payload.sub, email: payload.email, role: payload.role };
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.protect = protect;
