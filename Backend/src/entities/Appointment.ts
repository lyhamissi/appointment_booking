import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Customer } from './Customer';
import { Service } from './Service';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

@Entity('appointments')
@Index(['appointmentDate', 'startTime'])
export class Appointment {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'uuid' }) customerId!: string;
  @Column({ type: 'uuid' }) serviceId!: string;
  @Column({ type: 'date' }) appointmentDate!: string;
  @Column({ type: 'time' }) startTime!: string;
  @Column({ type: 'time' }) endTime!: string;
  @Column({ type: 'varchar', length: 20, default: 'PENDING' }) status!: AppointmentStatus;
  @Column({ type: 'text', nullable: true }) notes!: string | null;
  @ManyToOne(() => Customer, (customer) => customer.appointments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer!: Customer;
  @ManyToOne(() => Service, (service) => service.appointments)
  @JoinColumn({ name: 'serviceId' })
  service!: Service;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
