"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicController = void 0;
const typeorm_1 = require("typeorm");
const data_source_1 = require("../config/data-source");
const Appointment_1 = require("../entities/Appointment");
const Service_1 = require("../entities/Service");
const api_1 = require("../utils/api");
const date_1 = require("../utils/date");
const time_service_1 = require("../services/time.service");
exports.publicController = {
    home: async (_req, res) => {
        const today = (0, date_1.todayInKigali)();
        const nowMin = (0, date_1.nowMinutesInKigali)();
        const [bookingsCount, services] = await Promise.all([
            data_source_1.AppDataSource.getRepository(Appointment_1.Appointment).count({ where: { status: (0, typeorm_1.Not)('CANCELLED') } }),
            data_source_1.AppDataSource.getRepository(Service_1.Service).find({ where: { isActive: true }, order: { name: 'ASC' } }),
        ]);
        const nextAvailable = [];
        for (const service of services) {
            const booked = await data_source_1.AppDataSource.query(`SELECT "startTime"::text as "startTime", "endTime"::text as "endTime" FROM appointments
         WHERE "serviceId" = $1 AND "appointmentDate" = $2 AND status <> 'CANCELLED'`, [service.id, today]);
            const slot = (0, time_service_1.generateSlots)(service.duration).map((start) => {
                const end = (0, time_service_1.addDuration)(start, service.duration);
                const past = (0, time_service_1.toMinutes)(start) <= nowMin;
                const unavailable = past || booked.some((b) => (0, time_service_1.rangesOverlap)(start, end, b.startTime.slice(0, 5), b.endTime.slice(0, 5)));
                return { start, end, available: !unavailable };
            }).find((s) => s.available);
            if (slot)
                nextAvailable.push({ serviceId: service.id, serviceName: service.name, serviceSlug: service.slug, startTime: slot.start, endTime: slot.end });
            if (nextAvailable.length >= 3)
                break;
        }
        const stats = {};
        if (bookingsCount > 0)
            stats.bookingsCount = bookingsCount;
        // ratings/professionals intentionally omitted: no reliable source tables in DB
        (0, api_1.sendSuccess)(res, { date: today, stats, nextAvailable });
    },
};
