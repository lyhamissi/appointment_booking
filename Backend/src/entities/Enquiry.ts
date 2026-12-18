import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export type EnquiryStatus = 'NEW' | 'READ' | 'CLOSED';

@Entity('enquiries')
export class Enquiry {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ type: 'varchar', length: 150 }) name!: string;
  @Column({ type: 'varchar', length: 150 }) email!: string;
  @Column({ type: 'varchar', length: 200 }) subject!: string;
  @Column({ type: 'text' }) message!: string;
  @Column({ type: 'varchar', length: 20, default: 'NEW' }) status!: EnquiryStatus;
  @CreateDateColumn() createdAt!: Date;
}
