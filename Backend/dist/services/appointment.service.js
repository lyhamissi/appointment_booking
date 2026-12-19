"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointmentService = void 0;
const data_source_1 = require("../config/data-source");
const Appointment_1 = require("../entities/Appointment");
const Customer_1 = require("../entities/Customer");
const Service_1 = require("../entities/Service");
const api_1 = require("../utils/api");
const time_service_1 = require("./time.service");
const date_1 = require("../utils/date");
exports.appointmentService = {
    async create(input) {
        return data_source_1.AppDataSource.manager.transaction(async (manager) => {
            const service = await manager.findOne(Service_1.Service, { where: { id: input.serviceId } });
            if (!service)
                throw new api_1.AppError(404, 'Service not found');
            if (!service.isActive)
                throw new api_1.AppError(400, 'This service is not available');
            const startMin = (0, time_service_1.toMinutes)(input.startTime);
            if (startMin < 8 * 60 || startMin + service.duration > 18 * 60) {
                throw new api_1.AppError(400, 'Appointment must be within business hours (08:00 - 18:00)');
            }
            const endTime = (0, time_service_1.addDuration)(input.startTime, service.duration);
            await manager.query(`SET LOCAL lock_timeout = '5s'`);
            const conflicts = await manager.query(`SELECT id FROM appointments WHERE "serviceId" = $1 AND "appointmentDate" = $2
         AND status <> 'CANCELLED' AND ("startTime" < $4::time AND $3::time < "endTime")
         FOR UPDATE`, [input.serviceId, input.appointmentDate, input.startTime, endTime]);
            if (conflicts.length)
                throw new api_1.AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
            const email = input.email.toLowerCase().trim();
            let customer = await manager.findOne(Customer_1.Customer, { where: { email } });
            if (customer) {
                customer.fullName = input.fullName;
                customer.phone = input.phone;
                await manager.save(customer);
            }
            else {
                customer = manager.create(Customer_1.Customer, { fullName: input.fullName, email, phone: input.phone });
                await manager.save(customer);
            }
            const appointment = manager.create(Appointment_1.Appointment, {
                customerId: customer.id, serviceId: service.id, appointmentDate: input.appointmentDate,
                startTime: input.startTime, endTime, status: 'PENDING', notes: input.notes || null,
            });
            try {
                return await manager.save(appointment);
            }
            catch (error) {
                if (error && typeof error === 'object' && 'code' in error && error.code === '23P01') {
                    throw new api_1.AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
                }
                throw error;
            }
        });
    },
    async getAvailable(date, serviceId) {
        const service = await data_source_1.AppDataSource.getRepository(Service_1.Service).findOne({ where: { id: serviceId } });
        if (!service)
            throw new api_1.AppError(404, 'Service not found');
        if (!service.isActive)
            return { date, serviceId, slots: [] };
        const today = (0, date_1.todayInKigali)();
        if (date < today)
            return { date, serviceId, slots: [] };
        const booked = await data_source_1.AppDataSource.query(`SELECT "startTime"::text as "startTime", "endTime"::text as "endTime" FROM appointments
       WHERE "serviceId" = $1 AND "appointmentDate" = $2 AND status <> 'CANCELLED'`, [serviceId, date]);
        const minMinutes = date === today ? (0, date_1.nowMinutesInKigali)() : -1;
        const slots = (0, time_service_1.generateSlots)(service.duration).map((start) => {
            const end = (0, time_service_1.addDuration)(start, service.duration);
            const past = date === today && (0, time_service_1.toMinutes)(start) <= minMinutes;
            const unavailable = past || booked.some((b) => (0, time_service_1.rangesOverlap)(start, end, b.startTime.slice(0, 5), b.endTime.slice(0, 5)));
            return { start, end, available: !unavailable };
        });
        return { date, serviceId, slots };
    },
    async findAll(filters) {
        const qb = data_source_1.AppDataSource.getRepository(Appointment_1.Appointment)
            .createQueryBuilder('a')
            .leftJoinAndSelect('a.customer', 'customer')
            .leftJoinAndSelect('a.service', 'service')
            .orderBy('a.appointmentDate', 'DESC')
            .addOrderBy('a.startTime', 'DESC');
        if (filters.search)
            qb.andWhere('(customer."fullName" ILIKE :search OR customer.email ILIKE :search)', { search: `%${filters.search}%` });
        if (filters.status)
            qb.andWhere('a.status = :status', { status: filters.status });
        if (filters.date)
            qb.andWhere('a."appointmentDate" = :date', { date: filters.date });
        return qb.getMany();
    },
    async findOne(id) {
        const appointment = await data_source_1.AppDataSource.getRepository(Appointment_1.Appointment)
            .createQueryBuilder('a').leftJoinAndSelect('a.customer', 'customer').leftJoinAndSelect('a.service', 'service')
            .where('a.id = :id', { id }).getOne();
        if (!appointment)
            throw new api_1.AppError(404, 'Appointment not found');
        return appointment;
    },
    async update(id, input) {
        return data_source_1.AppDataSource.manager.transaction(async (manager) => {
            const appointment = await manager.findOne(Appointment_1.Appointment, { where: { id } });
            if (!appointment)
                throw new api_1.AppError(404, 'Appointment not found');
            const serviceId = input.serviceId || appointment.serviceId;
            const service = await manager.findOne(Service_1.Service, { where: { id: serviceId } });
            if (!service)
                throw new api_1.AppError(404, 'Service not found');
            const date = input.appointmentDate || appointment.appointmentDate;
            const start = input.startTime || appointment.startTime;
            const status = input.status || appointment.status;
            const end = (0, time_service_1.addDuration)(start, service.duration);
            if (status !== 'CANCELLED') {
                const conflicts = await manager.query(`SELECT id FROM appointments WHERE "serviceId" = $1 AND "appointmentDate" = $2 AND id <> $3
           AND status <> 'CANCELLED' AND ("startTime" < $5::time AND $4::time < "endTime") FOR UPDATE`, [serviceId, date, id, start, end]);
                if (conflicts.length)
                    throw new api_1.AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
            }
            Object.assign(appointment, { ...input, serviceId, appointmentDate: date, startTime: start, endTime: end, status });
            try {
                return await manager.save(appointment);
            }
            catch (error) {
                if (error && typeof error === 'object' && 'code' in error && error.code === '23P01') {
                    throw new api_1.AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
                }
                throw error;
            }
        });
    },
    async remove(id) {
        const result = await data_source_1.AppDataSource.getRepository(Appointment_1.Appointment).delete(id);
        if (!result.affected)
            throw new api_1.AppError(404, 'Appointment not found');
        return { id };
    },
};
