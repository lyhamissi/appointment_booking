"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const dotenv_1 = __importDefault(require("dotenv"));
const data_source_1 = require("../config/data-source");
const Admin_1 = require("../entities/Admin");
const Customer_1 = require("../entities/Customer");
const Service_1 = require("../entities/Service");
const Appointment_1 = require("../entities/Appointment");
const Enquiry_1 = require("../entities/Enquiry");
const time_service_1 = require("../services/time.service");
dotenv_1.default.config();
const run = async () => {
    await data_source_1.AppDataSource.initialize();
    const manager = data_source_1.AppDataSource.manager;
    const email = process.env.ADMIN_EMAIL?.trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!email || !adminPassword) {
        throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured before seeding');
    }
    if (!(await manager.findOne(Admin_1.Admin, { where: { email } }))) {
        await manager.save(manager.create(Admin_1.Admin, {
            name: 'Admin', email,
            passwordHash: await bcryptjs_1.default.hash(adminPassword, 10),
        }));
    }
    const serviceData = [
        { name: 'Haircut & Styling', description: 'Precision cut and styling by our senior stylists', duration: 45, price: 45, isActive: true },
        { name: 'Deep Tissue Massage', description: 'Relaxing therapeutic massage for muscle tension', duration: 60, price: 80, isActive: true },
        { name: ' Facial Treatment', description: 'Rejuvenating facial for all skin types', duration: 30, price: 55, isActive: true },
        { name: 'Manicure & Pedicure', description: 'Complete nail care and finishing', duration: 60, price: 65, isActive: true },
    ].map((s) => ({ ...s, name: s.name.trim() }));
    const services = [];
    for (const data of serviceData) {
        let service = await manager.findOne(Service_1.Service, { where: { name: data.name } });
        if (!service)
            service = await manager.save(manager.create(Service_1.Service, data));
        services.push(service);
    }
    const customerData = [
        { fullName: 'Sarah Johnson', email: 'sarah.johnson@example.com', phone: '+27831234567' },
        { fullName: 'Michael Brown', email: 'michael.brown@example.com', phone: '+27829876543' },
        { fullName: 'Emily Davis', email: 'emily.davis@example.com', phone: '+27721234568' },
    ];
    const customers = [];
    for (const data of customerData) {
        let customer = await manager.findOne(Customer_1.Customer, { where: { email: data.email } });
        if (!customer)
            customer = await manager.save(manager.create(Customer_1.Customer, data));
        customers.push(customer);
    }
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const appointmentDate = date.toISOString().slice(0, 10);
    const samples = [
        { customer: customers[0], service: services[0], startTime: '09:00', status: 'CONFIRMED', notes: 'Please use layering technique' },
        { customer: customers[1], service: services[1], startTime: '10:00', status: 'PENDING', notes: null },
        { customer: customers[2], service: services[2], startTime: '11:00', status: 'CONFIRMED', notes: 'Sensitive skin' },
    ];
    for (const s of samples) {
        const exists = await manager.findOne(Appointment_1.Appointment, { where: { customerId: s.customer.id, appointmentDate, startTime: s.startTime } });
        if (!exists) {
            await manager.save(manager.create(Appointment_1.Appointment, {
                customerId: s.customer.id, serviceId: s.service.id, appointmentDate,
                startTime: s.startTime, endTime: (0, time_service_1.addDuration)(s.startTime, s.service.duration),
                status: s.status, notes: s.notes,
            }));
        }
    }
    if (!(await manager.findOne(Enquiry_1.Enquiry, { where: { email: 'lyhamissi@gmail.com' } }))) {
        await manager.save(manager.create(Enquiry_1.Enquiry, {
            name: 'Jane Smith', email: 'lyhamissi@gmail.com', subject: 'Opening hours',
            message: 'Do you open on public holidays?', status: 'NEW',
        }));
    }
    console.log('Seed complete');
    await data_source_1.AppDataSource.destroy();
};
run().catch((error) => { console.error(error); process.exit(1); });
