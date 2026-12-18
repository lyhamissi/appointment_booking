import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Service } from '../entities/Service';
import { AppError, sendSuccess } from '../utils/api';
import { slugify } from '../utils/slug';

const repo = () => AppDataSource.getRepository(Service);

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const uniqueSlug = async (name: string, ignoreId?: string) => {
  const base = slugify(name);
  let candidate = base;
  let n = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await repo().findOne({ where: { slug: candidate } });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${base}-${n++}`;
  }
};

export const serviceController = {
  getAll: async (req: Request, res: Response) => {
    const active = req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined;
    sendSuccess(res, await repo().find({ where: active === undefined ? {} : { isActive: active }, order: { name: 'ASC' } }));
  },
  getOne: async (req: Request, res: Response) => {
    const idOrSlug = req.params.id;
    const service = isUuid(idOrSlug)
      ? await repo().findOne({ where: { id: idOrSlug } })
      : await repo().findOne({ where: { slug: idOrSlug } });
    if (!service) throw new AppError(404, 'Service not found');
    sendSuccess(res, service);
  },
  create: async (req: Request, res: Response) => {
    const exists = await repo().findOne({ where: { name: req.body.name } });
    if (exists) throw new AppError(409, 'A service with this name already exists');
    const slug = await uniqueSlug(req.body.name);
    const service = repo().create({ ...req.body, slug, price: Number(req.body.price) });
    sendSuccess(res, await repo().save(service), 'Service created', 201);
  },
  update: async (req: Request, res: Response) => {
    const service = await repo().findOne({ where: { id: req.params.id } });
    if (!service) throw new AppError(404, 'Service not found');
    if (req.body.name && req.body.name !== service.name) {
      const nameExists = await repo().findOne({ where: { name: req.body.name } });
      if (nameExists && nameExists.id !== service.id) throw new AppError(409, 'A service with this name already exists');
      service.slug = await uniqueSlug(req.body.name, service.id);
    }
    Object.assign(service, req.body, { price: req.body.price !== undefined ? Number(req.body.price) : service.price });
    sendSuccess(res, await repo().save(service), 'Service updated');
  },
  remove: async (req: Request, res: Response) => {
    const result = await repo().delete(req.params.id);
    if (!result.affected) throw new AppError(404, 'Service not found');
    sendSuccess(res, { id: req.params.id }, 'Service deleted');
  },
};
