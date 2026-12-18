import { Request, Response } from 'express';
import { Not } from 'typeorm';
import { AppDataSource } from '../config/data-source';
import { Appointment } from '../entities/Appointment';
import { Service } from '../entities/Service';
import { sendSuccess } from '../utils/api';
import { todayInKigali, nowMinutesInKigali } from '../utils/date';
import { addDuration, rangesOverlap, generateSlots, toMinutes } from '../services/time.service';

export const publicController = {
  home: async (_req: Request, res: Response) => {
    const today = todayInKigali();
    const nowMin = nowMinutesInKigali();
    const [bookingsCount, services] = await Promise.all([
      AppDataSource.getRepository(Appointment).count({ where: { status: Not('CANCELLED') } }),
      AppDataSource.getRepository(Service).find({ where: { isActive: true }, order: { name: 'ASC' } }),
    ]);

    const nextAvailable: { serviceId: string; serviceName: string; serviceSlug: string; startTime: string; endTime: string }[] = [];
    for (const service of services) {
      const booked: { startTime: string; endTime: string }[] = await AppDataSource.query(
        `SELECT "startTime"::text as "startTime", "endTime"::text as "endTime" FROM appointments
         WHERE "serviceId" = $1 AND "appointmentDate" = $2 AND status <> 'CANCELLED'`,
        [service.id, today],
      );
      const slot = generateSlots(service.duration).map((start) => {
        const end = addDuration(start, service.duration);
        const past = toMinutes(start) <= nowMin;
        const unavailable = past || booked.some((b) => rangesOverlap(start, end, b.startTime.slice(0, 5), b.endTime.slice(0, 5)));
        return { start, end, available: !unavailable };
      }).find((s) => s.available);
      if (slot) nextAvailable.push({ serviceId: service.id, serviceName: service.name, serviceSlug: service.slug, startTime: slot.start, endTime: slot.end });
      if (nextAvailable.length >= 3) break;
    }

    const stats: { bookingsCount?: number } = {};
    if (bookingsCount > 0) stats.bookingsCount = bookingsCount;
    // ratings/professionals intentionally omitted: no reliable source tables in DB

    sendSuccess(res, { date: today, stats, nextAvailable });
  },
};
