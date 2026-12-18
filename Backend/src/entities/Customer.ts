import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Appointment } from './Appointment';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'varchar', length: 150 }) fullName!: string;
  @Column({ type: 'varchar', length: 150, unique: true }) email!: string;
  @Column({ type: 'varchar', length: 30 }) phone!: string;
  @OneToMany(() => Appointment, (appointment) => appointment.customer) appointments!: Appointment[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
