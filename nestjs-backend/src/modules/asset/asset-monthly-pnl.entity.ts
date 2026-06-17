import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  JoinColumn, 
  Index 
} from 'typeorm';
import { Asset } from './asset.entity';

@Entity('asset_monthly_pnl')
@Index('idx_asset_pnl_asset_month', ['assetId', 'month'], { unique: true })
export class AssetMonthlyPNL {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id', type: 'uuid' })
  assetId: string;

  @ManyToOne(() => Asset, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({ type: 'date' })
  month: Date; // Keep as Date, format matches YYYY-MM-01

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0, transformer: {
    to: (val: number) => val,
    from: (val: string) => parseFloat(val || '0')
  }})
  revenue: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0, transformer: {
    to: (val: number) => val,
    from: (val: string) => parseFloat(val || '0')
  }})
  expense: number;

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0, transformer: {
    to: (val: number) => val,
    from: (val: string) => parseFloat(val || '0')
  }})
  profit: number; // calculated as revenue - expense

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0, transformer: {
    to: (val: number) => val,
    from: (val: string) => parseFloat(val || '0')
  }})
  cashflow: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
