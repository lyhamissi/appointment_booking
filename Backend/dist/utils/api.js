"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = exports.errorHandler = exports.sendSuccess = exports.asyncHandler = exports.AppError = void 0;
class AppError extends Error {
    constructor(statusCode, message, code) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'AppError';
    }
}
exports.AppError = AppError;
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
exports.asyncHandler = asyncHandler;
const sendSuccess = (res, data, message, status = 200) => res.status(status).json({ success: true, ...(message ? { message } : {}), data });
exports.sendSuccess = sendSuccess;
const errorHandler = (err, _req, res, _next) => {
    let status = 500;
    let message = 'Internal server error';
    let code;
    if (err instanceof AppError) {
        status = err.statusCode;
        message = err.message;
        code = err.code;
    }
    else if (err && typeof err === 'object' && 'code' in err && err.code === '23505') {
        status = 409;
        message = 'A record with these details already exists';
        code = 'DUPLICATE';
    }
    else if (err && typeof err === 'object' && 'code' in err && err.code === '23P01') {
        status = 409;
        message = 'This time slot is already booked. Please choose another time.';
        code = 'SLOT_CONFLICT';
    }
    else if (err instanceof Error) {
        message = err.message;
    }
    if (status >= 500)
        console.error(err);
    res.status(status).json({ success: false, error: { message, code } });
};
exports.errorHandler = errorHandler;
const notFound = (_req, _res, next) => next(new AppError(404, 'Route not found'));
exports.notFound = notFound;
