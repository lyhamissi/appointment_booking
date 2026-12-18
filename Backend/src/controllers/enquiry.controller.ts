import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Enquiry } from '../entities/Enquiry';
import { sendSuccess } from '../utils/api';

const repo = () => AppDataSource.getRepository(Enquiry);

export const enquiryController = {
  create: async (req: Request, res: Response) => sendSuccess(res, await repo().save(repo().create(req.body)), 'Message sent successfully', 201),
  getAll: async (_req: Request, res: Response) => sendSuccess(res, await repo().find({ order: { createdAt: 'DESC' } })),
};
