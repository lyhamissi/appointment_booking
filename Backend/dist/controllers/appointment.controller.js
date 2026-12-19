"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointmentController = void 0;
const appointment_service_1 = require("../services/appointment.service");
const api_1 = require("../utils/api");
exports.appointmentController = {
    create: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.create(req.body), 'Appointment booked successfully', 201),
    getAll: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.findAll({
        search: req.query.search, status: req.query.status, date: req.query.date,
    })),
    getOne: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.findOne(req.params.id)),
    update: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.update(req.params.id, req.body), 'Appointment updated'),
    updateStatus: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.update(req.params.id, { status: req.body.status }), 'Status updated'),
    remove: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.remove(req.params.id), 'Appointment deleted'),
    availability: async (req, res) => (0, api_1.sendSuccess)(res, await appointment_service_1.appointmentService.getAvailable(req.query.date, req.query.serviceId)),
};
