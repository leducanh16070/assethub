import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn 
} from 'typeorm';

@Entity('partner_commissions')
export class PartnerCommission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'partner_id', type: 'uuid' })
  partnerId: string;

  @Column({ name: 'period_month', type: 'integer' })
  periodMonth: number;

  @Column({ name: 'period_year', type: 'integer' })
  periodYear: number;

  @Column({ name: 'total_aum', type: 'decimal', precision: 20, scale: 2, nullable: true })
  totalAum: number;

  @Column({ name: 'total_profit', type: 'decimal', precision: 20, scale: 2, nullable: true })
  totalProfit: number;

  @Column({ name: 'commission_amount', type: 'decimal', precision: 20, scale: 2 })
  commissionAmount: number;

  @Column({ type: 'varchar', length: 3, default: 'VND' })
  currency: string;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: string; // pending, paid, cancelled

  @Column({ name: 'paid_at', type: 'timestamp', nullable: true })
  paidAt: Date;

  @Column({ name: 'paid_by', type: 'uuid', nullable: true })
  paidBy: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
