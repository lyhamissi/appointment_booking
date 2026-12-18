import { AppDataSource } from '../config/data-source';
import { Appointment, AppointmentStatus } from '../entities/Appointment';
import { Customer } from '../entities/Customer';
import { Service } from '../entities/Service';
import { AppError } from '../utils/api';
import { addDuration, rangesOverlap, toMinutes, generateSlots } from './time.service';
import { todayInKigali, nowMinutesInKigali } from '../utils/date';

type CreateInput = {
  fullName: string; email: string; phone: string; serviceId: string;
  appointmentDate: string; startTime: string; notes?: string | null;
};

export const appointmentService = {
  async create(input: CreateInput) {
    return AppDataSource.manager.transaction(async (manager) => {
      const service = await manager.findOne(Service, { where: { id: input.serviceId } });
      if (!service) throw new AppError(404, 'Service not found');
      if (!service.isActive) throw new AppError(400, 'This service is not available');

      const startMin = toMinutes(input.startTime);
      if (startMin < 8 * 60 || startMin + service.duration > 18 * 60) {
        throw new AppError(400, 'Appointment must be within business hours (08:00 - 18:00)');
      }
      const endTime = addDuration(input.startTime, service.duration);

      await manager.query(`SET LOCAL lock_timeout = '5s'`);
      const conflicts: { id: string }[] = await manager.query(
        `SELECT id FROM appointments WHERE "serviceId" = $1 AND "appointmentDate" = $2
         AND status <> 'CANCELLED' AND ("startTime" < $4::time AND $3::time < "endTime")
         FOR UPDATE`,
        [input.serviceId, input.appointmentDate, input.startTime, endTime],
      );
      if (conflicts.length) throw new AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');

      const email = input.email.toLowerCase().trim();
      let customer = await manager.findOne(Customer, { where: { email } });
      if (customer) {
        customer.fullName = input.fullName;
        customer.phone = input.phone;
        await manager.save(customer);
      } else {
        customer = manager.create(Customer, { fullName: input.fullName, email, phone: input.phone });
        await manager.save(customer);
      }

      const appointment = manager.create(Appointment, {
        customerId: customer.id, serviceId: service.id, appointmentDate: input.appointmentDate,
        startTime: input.startTime, endTime, status: 'PENDING', notes: input.notes || null,
      });
      try {
        return await manager.save(appointment);
      } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === '23P01') {
          throw new AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
        }
        throw error;
      }
    });
  },

  async getAvailable(date: string, serviceId: string) {
    const service = await AppDataSource.getRepository(Service).findOne({ where: { id: serviceId } });
    if (!service) throw new AppError(404, 'Service not found');
    if (!service.isActive) return { date, serviceId, slots: [] };
    const today = todayInKigali();
    if (date < today) return { date, serviceId, slots: [] };
    const booked: { startTime: string; endTime: string }[] = await AppDataSource.query(
      `SELECT "startTime"::text as "startTime", "endTime"::text as "endTime" FROM appointments
       WHERE "serviceId" = $1 AND "appointmentDate" = $2 AND status <> 'CANCELLED'`,
      [serviceId, date],
    );
    const minMinutes = date === today ? nowMinutesInKigali() : -1;
    const slots = generateSlots(service.duration).map((start) => {
      const end = addDuration(start, service.duration);
      const past = date === today && toMinutes(start) <= minMinutes;
      const unavailable = past || booked.some((b) => rangesOverlap(start, end, b.startTime.slice(0, 5), b.endTime.slice(0, 5)));
      return { start, end, available: !unavailable };
    });
    return { date, serviceId, slots };
  },

  async findAll(filters: { search?: string; status?: string; date?: string }) {
    const qb = AppDataSource.getRepository(Appointment)
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.customer', 'customer')
      .leftJoinAndSelect('a.service', 'service')
      .orderBy('a.appointmentDate', 'DESC')
      .addOrderBy('a.startTime', 'DESC');
    if (filters.search) qb.andWhere('(customer."fullName" ILIKE :search OR customer.email ILIKE :search)', { search: `%${filters.search}%` });
    if (filters.status) qb.andWhere('a.status = :status', { status: filters.status });
    if (filters.date) qb.andWhere('a."appointmentDate" = :date', { date: filters.date });
    return qb.getMany();
  },

  async findOne(id: string) {
    const appointment = await AppDataSource.getRepository(Appointment)
      .createQueryBuilder('a').leftJoinAndSelect('a.customer', 'customer').leftJoinAndSelect('a.service', 'service')
      .where('a.id = :id', { id }).getOne();
    if (!appointment) throw new AppError(404, 'Appointment not found');
    return appointment;
  },

  async update(id: string, input: Partial<{ customerId: string; serviceId: string; appointmentDate: string; startTime: string; notes: string | null; status: AppointmentStatus }>) {
    return AppDataSource.manager.transaction(async (manager) => {
      const appointment = await manager.findOne(Appointment, { where: { id } });
      if (!appointment) throw new AppError(404, 'Appointment not found');
      const serviceId = input.serviceId || appointment.serviceId;
      const service = await manager.findOne(Service, { where: { id: serviceId } });
      if (!service) throw new AppError(404, 'Service not found');
      const date = input.appointmentDate || appointment.appointmentDate;
      const start = input.startTime || appointment.startTime;
      const status = input.status || appointment.status;
      const end = addDuration(start, service.duration);
      if (status !== 'CANCELLED') {
        const conflicts: { id: string }[] = await manager.query(
          `SELECT id FROM appointments WHERE "serviceId" = $1 AND "appointmentDate" = $2 AND id <> $3
           AND status <> 'CANCELLED' AND ("startTime" < $5::time AND $4::time < "endTime") FOR UPDATE`,
          [serviceId, date, id, start, end],
        );
        if (conflicts.length) throw new AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
      }
      Object.assign(appointment, { ...input, serviceId, appointmentDate: date, startTime: start, endTime: end, status });
      try {
        return await manager.save(appointment);
      } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === '23P01') {
          throw new AppError(409, 'This time slot is already booked. Please choose another time.', 'SLOT_CONFLICT');
        }
        throw error;
      }
    });
  },

  async remove(id: string) {
    const result = await AppDataSource.getRepository(Appointment).delete(id);
    if (!result.affected) throw new AppError(404, 'Appointment not found');
    return { id };
  },
};
