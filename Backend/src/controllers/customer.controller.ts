import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Customer } from '../entities/Customer';
import { Appointment } from '../entities/Appointment';
import { AppError, sendSuccess } from '../utils/api';

export const customerController = {
  getAll: async (_req: Request, res: Response) => {
    const customers = await AppDataSource.getRepository(Customer)
      .createQueryBuilder('c').loadRelationCountAndMap('c.appointmentCount', 'c.appointments')
      .orderBy('c."createdAt"', 'DESC').getMany();
    sendSuccess(res, customers);
  },
  getOne: async (req: Request, res: Response) => {
    const customer = await AppDataSource.getRepository(Customer).findOne({ where: { id: req.params.id } });
    if (!customer) throw new AppError(404, 'Customer not found');
    const history = await AppDataSource.getRepository(Appointment)
      .createQueryBuilder('a').leftJoinAndSelect('a.service', 'service')
      .where('a."customerId" = :id', { id: req.params.id })
      .orderBy('a."appointmentDate"', 'DESC').getMany();
    sendSuccess(res, { ...customer, appointments: history });
  },
};
