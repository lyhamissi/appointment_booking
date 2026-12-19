"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enquiryController = void 0;
const data_source_1 = require("../config/data-source");
const Enquiry_1 = require("../entities/Enquiry");
const api_1 = require("../utils/api");
const repo = () => data_source_1.AppDataSource.getRepository(Enquiry_1.Enquiry);
exports.enquiryController = {
    create: async (req, res) => (0, api_1.sendSuccess)(res, await repo().save(repo().create(req.body)), 'Message sent successfully', 201),
    getAll: async (_req, res) => (0, api_1.sendSuccess)(res, await repo().find({ order: { createdAt: 'DESC' } })),
};
