import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess } from '../utils/api';

export const authController = {
  login: async (req: Request, res: Response) => sendSuccess(res, await authService.login(req.body.email, req.body.password), 'Login successful'),
  me: async (req: Request, res: Response) => sendSuccess(res, req.admin),
};
