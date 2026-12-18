import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Appointment } from './Appointment';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'varchar', length: 150, unique: true }) name!: string;
  @Column({ type: 'varchar', length: 180, unique: true }) slug!: string;
  @Column({ type: 'text', default: '' }) description!: string;
  @Column({ type: 'int' }) duration!: number;
  @Column({ type: 'numeric', precision: 10, scale: 2 }) price!: number;
  @Column({ type: 'boolean', default: true }) isActive!: boolean;
  @OneToMany(() => Appointment, (appointment) => appointment.service) appointments!: Appointment[];
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
