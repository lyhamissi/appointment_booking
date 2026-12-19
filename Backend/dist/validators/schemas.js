"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.availabilitySchema = exports.enquirySchema = exports.updateServiceSchema = exports.createServiceSchema = exports.statusSchema = exports.updateAppointmentSchema = exports.createAppointmentSchema = exports.timeSchema = exports.dateSchema = exports.phoneSchema = exports.emailSchema = void 0;
const zod_1 = require("zod");
const date_1 = require("../utils/date");
exports.emailSchema = zod_1.z.string().email('Invalid email address').max(150);
exports.phoneSchema = zod_1.z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, 'Invalid phone number');
exports.dateSchema = zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format');
exports.timeSchema = zod_1.z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Invalid time format');
exports.createAppointmentSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2, 'Full name is required').max(150),
    email: exports.emailSchema,
    phone: exports.phoneSchema,
    serviceId: zod_1.z.string().uuid('Invalid service'),
    appointmentDate: exports.dateSchema,
    startTime: exports.timeSchema,
    notes: zod_1.z.string().max(1000).optional().nullable(),
}).refine((data) => data.appointmentDate >= (0, date_1.todayInKigali)(), { message: 'Appointment date cannot be in the past', path: ['appointmentDate'] });
exports.updateAppointmentSchema = zod_1.z.object({
    customerId: zod_1.z.string().uuid().optional(),
    serviceId: zod_1.z.string().uuid().optional(),
    appointmentDate: exports.dateSchema.optional(),
    startTime: exports.timeSchema.optional(),
    notes: zod_1.z.string().max(1000).optional().nullable(),
    status: zod_1.z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']).optional(),
});
exports.statusSchema = zod_1.z.object({ status: zod_1.z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']) });
exports.createServiceSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(150),
    description: zod_1.z.string().max(2000).default(''),
    duration: zod_1.z.number().int().positive().max(480),
    price: zod_1.z.number().min(0),
    isActive: zod_1.z.boolean().default(true),
});
exports.updateServiceSchema = exports.createServiceSchema.partial();
exports.enquirySchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(150),
    email: exports.emailSchema,
    subject: zod_1.z.string().trim().min(2).max(200),
    message: zod_1.z.string().trim().min(5).max(5000),
});
exports.availabilitySchema = zod_1.z.object({
    date: exports.dateSchema,
    serviceId: zod_1.z.string().uuid(),
});
exports.loginSchema = zod_1.z.object({
    email: exports.emailSchema,
    password: zod_1.z.string().min(1),
});
