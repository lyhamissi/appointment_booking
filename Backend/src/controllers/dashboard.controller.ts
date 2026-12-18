import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Appointment } from '../entities/Appointment';
import { Customer } from '../entities/Customer';
import { Enquiry } from '../entities/Enquiry';
import { sendSuccess } from '../utils/api';

export const dashboardController = {
  stats: async (_req: Request, res: Response) => {
    const repo = AppDataSource.getRepository(Appointment);
    const today = new Date().toISOString().slice(0, 10);
    const [total, pending, confirmed, cancelled, todayCount, customers] = await Promise.all([
      repo.count(),
      repo.count({ where: { status: 'PENDING' } }),
      repo.count({ where: { status: 'CONFIRMED' } }),
      repo.count({ where: { status: 'CANCELLED' } }),
      repo.createQueryBuilder('a').where('a."appointmentDate" = :today', { today }).getCount(),
      AppDataSource.getRepository(Customer).count(),
    ]);
    sendSuccess(res, { total, pending, confirmed, cancelled, todayCount, customers });
  },
  appointments: async (_req: Request, res: Response) => {
    const today = new Date().toISOString().slice(0, 10);
    const appointments = await AppDataSource.getRepository(Appointment)
      .createQueryBuilder('a').leftJoinAndSelect('a.customer', 'customer').leftJoinAndSelect('a.service', 'service')
      .where('a."appointmentDate" >= :today', { today }).andWhere("a.status <> 'CANCELLED'")
      .orderBy('a."appointmentDate"', 'ASC').addOrderBy('a.startTime', 'ASC').take(8).getMany();
    sendSuccess(res, appointments);
  },
  monthly: async (req: Request, res: Response) => {
    const year = Number(req.query.year || new Date().getFullYear());
    const rows: { month: number; count: number }[] = await AppDataSource.query(
      `SELECT EXTRACT(MONTH FROM "appointmentDate")::int as month, COUNT(*)::int as count
       FROM appointments WHERE EXTRACT(YEAR FROM "appointmentDate") = $1 GROUP BY month ORDER BY month`, [year],
    );
    sendSuccess(res, Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: rows.find((r) => r.month === i + 1)?.count || 0 })));
  },
  enquiries: async (_req: Request, res: Response) => {
    sendSuccess(res, await AppDataSource.getRepository(Enquiry).find({ order: { createdAt: 'DESC' }, take: 5 }));
  },
};
