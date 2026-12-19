"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customerController = void 0;
const data_source_1 = require("../config/data-source");
const Customer_1 = require("../entities/Customer");
const Appointment_1 = require("../entities/Appointment");
const api_1 = require("../utils/api");
exports.customerController = {
    getAll: async (_req, res) => {
        const customers = await data_source_1.AppDataSource.getRepository(Customer_1.Customer)
            .createQueryBuilder('c').loadRelationCountAndMap('c.appointmentCount', 'c.appointments')
            .orderBy('c."createdAt"', 'DESC').getMany();
        (0, api_1.sendSuccess)(res, customers);
    },
    getOne: async (req, res) => {
        const customer = await data_source_1.AppDataSource.getRepository(Customer_1.Customer).findOne({ where: { id: req.params.id } });
        if (!customer)
            throw new api_1.AppError(404, 'Customer not found');
        const history = await data_source_1.AppDataSource.getRepository(Appointment_1.Appointment)
            .createQueryBuilder('a').leftJoinAndSelect('a.service', 'service')
            .where('a."customerId" = :id', { id: req.params.id })
            .orderBy('a."appointmentDate"', 'DESC').getMany();
        (0, api_1.sendSuccess)(res, { ...customer, appointments: history });
    },
};
