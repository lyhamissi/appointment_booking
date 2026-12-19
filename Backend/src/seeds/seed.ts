import 'reflect-metadata';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { AppDataSource } from '../config/data-source';
import { Admin } from '../entities/Admin';
import { Customer } from '../entities/Customer';
import { Service } from '../entities/Service';
import { Appointment } from '../entities/Appointment';
import { Enquiry } from '../entities/Enquiry';
import { addDuration } from '../services/time.service';

dotenv.config();

const run = async () => {
  await AppDataSource.initialize();
  const manager = AppDataSource.manager;
  const email = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!email || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured before seeding');
  }
  if (!(await manager.findOne(Admin, { where: { email } }))) {
    await manager.save(manager.create(Admin, {
      name: 'Admin', email,
      passwordHash: await bcrypt.hash(adminPassword, 10),
    }));
  }

  const serviceData = [
    { name: 'Haircut & Styling', description: 'Precision cut and styling by our senior stylists', duration: 45, price: 45, isActive: true },
    { name: 'Deep Tissue Massage', description: 'Relaxing therapeutic massage for muscle tension', duration: 60, price: 80, isActive: true },
    { name: ' Facial Treatment', description: 'Rejuvenating facial for all skin types', duration: 30, price: 55, isActive: true },
    { name: 'Manicure & Pedicure', description: 'Complete nail care and finishing', duration: 60, price: 65, isActive: true },
  ].map((s) => ({ ...s, name: s.name.trim() }));
  const services: Service[] = [];
  for (const data of serviceData) {
    let service = await manager.findOne(Service, { where: { name: data.name } });
    if (!service) service = await manager.save(manager.create(Service, data));
    services.push(service);
  }

  const customerData = [
    { fullName: 'Sarah Johnson', email: 'sarah.johnson@example.com', phone: '+27831234567' },
    { fullName: 'Michael Brown', email: 'michael.brown@example.com', phone: '+27829876543' },
    { fullName: 'Emily Davis', email: 'emily.davis@example.com', phone: '+27721234568' },
  ];
  const customers: Customer[] = [];
  for (const data of customerData) {
    let customer = await manager.findOne(Customer, { where: { email: data.email } });
    if (!customer) customer = await manager.save(manager.create(Customer, data));
    customers.push(customer);
  }

  const date = new Date();
  date.setDate(date.getDate() + 1);
  const appointmentDate = date.toISOString().slice(0, 10);
  const samples = [
    { customer: customers[0], service: services[0], startTime: '09:00', status: 'CONFIRMED' as const, notes: 'Please use layering technique' },
    { customer: customers[1], service: services[1], startTime: '10:00', status: 'PENDING' as const, notes: null },
    { customer: customers[2], service: services[2], startTime: '11:00', status: 'CONFIRMED' as const, notes: 'Sensitive skin' },
  ];
  for (const s of samples) {
    const exists = await manager.findOne(Appointment, { where: { customerId: s.customer.id, appointmentDate, startTime: s.startTime } });
    if (!exists) {
      await manager.save(manager.create(Appointment, {
        customerId: s.customer.id, serviceId: s.service.id, appointmentDate,
        startTime: s.startTime, endTime: addDuration(s.startTime, s.service.duration),
        status: s.status, notes: s.notes,
      }));
    }
  }

  if (!(await manager.findOne(Enquiry, { where: { email: 'lyhamissi@gmail.com' } }))) {
    await manager.save(manager.create(Enquiry, {
      name: 'Jane Smith', email: 'lyhamissi@gmail.com', subject: 'Opening hours',
      message: 'Do you open on public holidays?', status: 'NEW',
    }));
  }
  console.log('Seed complete');
  await AppDataSource.destroy();
};

run().catch((error) => { console.error(error); process.exit(1); });
