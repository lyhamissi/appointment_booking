"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const auth_service_1 = require("../services/auth.service");
const api_1 = require("../utils/api");
exports.authController = {
    login: async (req, res) => (0, api_1.sendSuccess)(res, await auth_service_1.authService.login(req.body.email, req.body.password), 'Login successful'),
    me: async (req, res) => (0, api_1.sendSuccess)(res, req.admin),
};
