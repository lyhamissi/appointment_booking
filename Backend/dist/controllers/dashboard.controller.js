"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardController = void 0;
const data_source_1 = require("../config/data-source");
const Appointment_1 = require("../entities/Appointment");
const Customer_1 = require("../entities/Customer");
const Enquiry_1 = require("../entities/Enquiry");
const api_1 = require("../utils/api");
const date_1 = require("../utils/date");
exports.dashboardController = {
    stats: async (_req, res) => {
        const repo = data_source_1.AppDataSource.getRepository(Appointment_1.Appointment);
        const today = (0, date_1.todayInKigali)();
        const [total, pending, confirmed, cancelled, todayCount, customers] = await Promise.all([
            repo.count(),
            repo.count({ where: { status: 'PENDING' } }),
            repo.count({ where: { status: 'CONFIRMED' } }),
            repo.count({ where: { status: 'CANCELLED' } }),
            repo.createQueryBuilder('a').where('a."appointmentDate" = :today', { today }).getCount(),
            data_source_1.AppDataSource.getRepository(Customer_1.Customer).count(),
        ]);
        (0, api_1.sendSuccess)(res, { total, pending, confirmed, cancelled, todayCount, customers });
    },
    appointments: async (_req, res) => {
        const today = (0, date_1.todayInKigali)();
        const appointments = await data_source_1.AppDataSource.getRepository(Appointment_1.Appointment)
            .createQueryBuilder('a').leftJoinAndSelect('a.customer', 'customer').leftJoinAndSelect('a.service', 'service')
            .where('a.appointmentDate >= :today', { today }).andWhere("a.status <> 'CANCELLED'")
            .orderBy('a.appointmentDate', 'ASC').addOrderBy('a.startTime', 'ASC').take(8).getMany();
        (0, api_1.sendSuccess)(res, appointments);
    },
    monthly: async (req, res) => {
        const year = Number(req.query.year || new Date().getFullYear());
        const rows = await data_source_1.AppDataSource.query(`SELECT EXTRACT(MONTH FROM "appointmentDate")::int as month, COUNT(*)::int as count
       FROM appointments WHERE EXTRACT(YEAR FROM "appointmentDate") = $1 GROUP BY month ORDER BY month`, [year]);
        (0, api_1.sendSuccess)(res, Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: rows.find((r) => r.month === i + 1)?.count || 0 })));
    },
    enquiries: async (_req, res) => {
        (0, api_1.sendSuccess)(res, await data_source_1.AppDataSource.getRepository(Enquiry_1.Enquiry).find({ order: { createdAt: 'DESC' }, take: 5 }));
    },
};
