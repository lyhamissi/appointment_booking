import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { AppError } from '../utils/api';

declare global {
  namespace Express {
    interface Request { admin?: { id: string; email: string; role: string } }
  }
}

export const protect = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new AppError(401, 'Authentication required'));
  try {
    const payload = authService.verify(header.slice(7));
    req.admin = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch (error) {
    next(error);
  }
};
