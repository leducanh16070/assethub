import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('salary_configs')
export class SalaryConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'staff_id', type: 'varchar', length: 50 })
  staffId: string;

  @Column({ name: 'base_salary', type: 'numeric', precision: 15, scale: 2, default: 0 })
  baseSalary: number;

  @Column({ name: 'allowance', type: 'numeric', precision: 15, scale: 2, default: 0 })
  allowance: number;

  @Column({ name: 'effective_date', type: 'date' })
  effectiveDate: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt: Date;
}
