import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('commission_payments')
export class CommissionPayment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'staff_id', type: 'varchar', length: 50 })
  staffId: string;

  @Column({ name: 'amount', type: 'numeric', precision: 15, scale: 2, default: 0 })
  amount: number;

  @Column({ name: 'period', type: 'varchar', length: 20 })
  period: string; // e.g., "06/2026", "2026-Q2"

  @Column({ name: 'paid_by', type: 'varchar', length: 100 })
  paidBy: string; // Admin / HR User account id

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'paid_at', type: 'timestamp with time zone' })
  paidAt: Date;
}
