import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn, 
  OneToMany,
  Index 
} from 'typeorm';
import { AssetOwner } from './asset-owner.entity';

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_code', type: 'varchar', length: 20, unique: true, nullable: true })
  @Index('idx_assets_code')
  assetCode: string;

  @Column({ type: 'varchar', length: 255 })
  name: string; // matches asset_name or original name

  @Column({ type: 'varchar', length: 100 })
  type: string; // real_estate, equity, bond, cash, infrastructure, other

  @Column({ type: 'double precision', default: 0 })
  value: number;

  @Column({ type: 'varchar', length: 3, default: 'VND' })
  currency: string;

  @Column({ name: 'acquisition_date', type: 'date', nullable: true })
  acquisitionDate: Date;

  @Column({ name: 'acquisition_value', type: 'double precision', default: 0, nullable: true })
  acquisitionValue: number;

  @Column({ name: 'current_value', type: 'double precision', default: 0, nullable: true })
  currentValue: number;

  @Column({ type: 'text', nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string;

  @Column({ type: 'double precision', default: 0 })
  noi: number; // Net Operating Income

  @Column({ name: 'loan_balance', type: 'double precision', default: 0 })
  loanBalance: number;

  @Column({ name: 'collateral_value', type: 'double precision', default: 0 })
  collateralValue: number;

  @Column({ name: 'project_id', type: 'varchar', nullable: true })
  @Index('idx_assets_project_id')
  projectId: string;

  @Column({ type: 'double precision', default: 0 })
  ltv: number; // Loan to Value ratio (%)

  @Column({ type: 'double precision', default: 0 })
  dscr: number; // Debt Service Coverage Ratio (x)

  @Column({ name: 'created_by', type: 'varchar', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'varchar', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date;

  @OneToMany(() => AssetOwner, (owner) => owner.asset, { cascade: true })
  assetOwners: AssetOwner[];
}
