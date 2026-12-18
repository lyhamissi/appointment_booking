import { Router } from 'express';
import { appointmentController } from '../controllers/appointment.controller';
import { serviceController } from '../controllers/service.controller';
import { customerController } from '../controllers/customer.controller';
import { enquiryController } from '../controllers/enquiry.controller';
import { dashboardController } from '../controllers/dashboard.controller';
import { authController } from '../controllers/auth.controller';
import { publicController } from '../controllers/public.controller';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../utils/api';
import {
  createAppointmentSchema, updateAppointmentSchema, statusSchema, createServiceSchema,
  updateServiceSchema, enquirySchema, availabilitySchema, loginSchema,
} from '../validators/schemas';

const router = Router();
const h = asyncHandler;

router.post('/auth/login', validate(loginSchema, 'body'), h(authController.login));
router.get('/auth/me', protect, h(authController.me));

router.get('/services', h(serviceController.getAll));
router.get('/services/:id', h(serviceController.getOne));

router.post('/appointments', validate(createAppointmentSchema, 'body'), h(appointmentController.create));
router.get('/availability', validate(availabilitySchema, 'query'), h(appointmentController.availability));
router.get('/public/home', h(publicController.home));

router.post('/enquiries', validate(enquirySchema, 'body'), h(enquiryController.create));

router.use(protect);

router.get('/appointments', h(appointmentController.getAll));
router.get('/appointments/:id', h(appointmentController.getOne));
router.put('/appointments/:id', validate(updateAppointmentSchema, 'body'), h(appointmentController.update));
router.patch('/appointments/:id/status', validate(statusSchema, 'body'), h(appointmentController.updateStatus));
router.delete('/appointments/:id', h(appointmentController.remove));
router.post('/services', validate(createServiceSchema, 'body'), h(serviceController.create));
router.put('/services/:id', validate(updateServiceSchema, 'body'), h(serviceController.update));
router.delete('/services/:id', h(serviceController.remove));
router.get('/customers', h(customerController.getAll));
router.get('/customers/:id', h(customerController.getOne));
router.get('/dashboard/stats', h(dashboardController.stats));
router.get('/dashboard/appointments', h(dashboardController.appointments));
router.get('/dashboard/monthly', h(dashboardController.monthly));
router.get('/enquiries', h(enquiryController.getAll));

export default router;
