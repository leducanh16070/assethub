import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  type: 'inflow' | 'outflow' | 'transfer';

  @Column({ type: 'double precision', default: 0 })
  amount: number;

  @Column({ type: 'varchar', length: 30, default: 'pending' })
  status: 'pending' | 'signed' | 'approved' | 'rejected';

  @Column({ name: 'source_account', type: 'varchar', length: 150, nullable: true })
  sourceAccount: string;

  @Column({ name: 'destination_account', type: 'varchar', length: 150, nullable: true })
  destinationAccount: string;

  @Column({ name: 'reference_code', type: 'varchar', length: 100, unique: true })
  referenceCode: string;

  @Column({ name: 'project_id', type: 'varchar', nullable: true })
  @Index('idx_transactions_project_id')
  projectId: string;

  @Column({ name: 'created_by', type: 'varchar', nullable: true })
  createdBy: string;

  @Column({ name: 'approved_by', type: 'varchar', nullable: true })
  approvedBy: string;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
