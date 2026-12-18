import { Request, Response } from 'express';
import { appointmentService } from '../services/appointment.service';
import { sendSuccess } from '../utils/api';

export const appointmentController = {
  create: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.create(req.body), 'Appointment booked successfully', 201),
  getAll: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.findAll({
    search: req.query.search as string, status: req.query.status as string, date: req.query.date as string,
  })),
  getOne: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.findOne(req.params.id)),
  update: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.update(req.params.id, req.body), 'Appointment updated'),
  updateStatus: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.update(req.params.id, { status: req.body.status }), 'Status updated'),
  remove: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.remove(req.params.id), 'Appointment deleted'),
  availability: async (req: Request, res: Response) => sendSuccess(res, await appointmentService.getAvailable(req.query.date as string, req.query.serviceId as string)),
};
