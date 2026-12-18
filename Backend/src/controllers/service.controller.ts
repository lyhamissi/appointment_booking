import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Service } from '../entities/Service';
import { AppError, sendSuccess } from '../utils/api';

const repo = () => AppDataSource.getRepository(Service);

export const serviceController = {
  getAll: async (_req: Request, res: Response) => sendSuccess(res, await repo().find({ order: { name: 'ASC' } })),
  getOne: async (req: Request, res: Response) => {
    const service = await repo().findOne({ where: { id: req.params.id } });
    if (!service) throw new AppError(404, 'Service not found');
    sendSuccess(res, service);
  },
  create: async (req: Request, res: Response) => {
    const exists = await repo().findOne({ where: { name: req.body.name } });
    if (exists) throw new AppError(409, 'A service with this name already exists');
    const service = repo().create({ ...req.body, price: Number(req.body.price) });
    sendSuccess(res, await repo().save(service), 'Service created', 201);
  },
  update: async (req: Request, res: Response) => {
    const service = await repo().findOne({ where: { id: req.params.id } });
    if (!service) throw new AppError(404, 'Service not found');
    Object.assign(service, req.body, { price: req.body.price !== undefined ? Number(req.body.price) : service.price });
    sendSuccess(res, await repo().save(service), 'Service updated');
  },
  remove: async (req: Request, res: Response) => {
    const result = await repo().delete(req.params.id);
    if (!result.affected) throw new AppError(404, 'Service not found');
    sendSuccess(res, { id: req.params.id }, 'Service deleted');
  },
};
