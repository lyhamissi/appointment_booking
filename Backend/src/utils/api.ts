import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(public statusCode: number, message: string, public code?: string) {
    super(message);
    this.name = 'AppError';
  }
}

export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => Promise.resolve(fn(req, res, next)).catch(next);

export const sendSuccess = (res: Response, data: unknown, message?: string, status = 200) =>
  res.status(status).json({ success: true, ...(message ? { message } : {}), data });

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  let status = 500;
  let message = 'Internal server error';
  let code: string | undefined;
  if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
    code = err.code;
  } else if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === '23505') {
    status = 409;
    message = 'A record with these details already exists';
    code = 'DUPLICATE';
  } else if (err && typeof err === 'object' && 'code' in err && (err as { code: string }).code === '23P01') {
    status = 409;
    message = 'This time slot is already booked. Please choose another time.';
    code = 'SLOT_CONFLICT';
  } else if (err instanceof Error) {
    message = err.message;
  }
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, error: { message, code } });
};

export const notFound = (_req: Request, _res: Response, next: NextFunction) => next(new AppError(404, 'Route not found'));
