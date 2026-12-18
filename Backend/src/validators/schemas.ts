import { z } from 'zod';

export const emailSchema = z.string().email('Invalid email address').max(150);
export const phoneSchema = z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, 'Invalid phone number');
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format');
export const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Invalid time format');

export const createAppointmentSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  email: emailSchema,
  phone: phoneSchema,
  serviceId: z.string().uuid('Invalid service'),
  appointmentDate: dateSchema,
  startTime: timeSchema,
  notes: z.string().max(1000).optional().nullable(),
}).refine((data) => {
  const today = new Date().toISOString().slice(0, 10);
  return data.appointmentDate >= today;
}, { message: 'Appointment date cannot be in the past', path: ['appointmentDate'] });

export const updateAppointmentSchema = z.object({
  customerId: z.string().uuid().optional(),
  serviceId: z.string().uuid().optional(),
  appointmentDate: dateSchema.optional(),
  startTime: timeSchema.optional(),
  notes: z.string().max(1000).optional().nullable(),
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']).optional(),
});

export const statusSchema = z.object({ status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED']) });

export const createServiceSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().max(2000).default(''),
  duration: z.number().int().positive().max(480),
  price: z.number().min(0),
  isActive: z.boolean().default(true),
});

export const updateServiceSchema = createServiceSchema.partial();

export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: emailSchema,
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(5000),
});

export const availabilitySchema = z.object({
  date: dateSchema,
  serviceId: z.string().uuid(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});
