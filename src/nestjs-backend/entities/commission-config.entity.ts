import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('commission_configs')
export class CommissionConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'staff_id', type: 'varchar', length: 50 })
  staffId: string;

  @Column({ name: 'commission_rate', type: 'numeric', precision: 8, scale: 2, default: 0 })
  commissionRate: number; // percentage (e.g. 5.5 => 5.5%) or flat amount if fixed

  @Column({ name: 'commission_type', type: 'varchar', length: 10, default: 'percent' })
  commissionType: 'fixed' | 'percent';

  @Column({ name: 'target_amount', type: 'numeric', precision: 15, scale: 2, default: 0 })
  targetAmount: number; // Sales target trigger threshold

  @Column({ name: 'valid_from', type: 'date' })
  validFrom: string;

  @Column({ name: 'valid_to', type: 'date' })
  validTo: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt: Date;
}
