import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  ManyToOne, 
  JoinColumn, 
  Index 
} from 'typeorm';
import { Asset } from './asset.entity';

@Entity('asset_owners')
@Index('idx_asset_owners_asset', ['assetId'])
export class AssetOwner {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_id', type: 'uuid' })
  assetId: string;

  @ManyToOne(() => Asset, (asset) => asset.assetOwners, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;

  @Column({ name: 'owner_type', type: 'varchar', length: 20 })
  ownerType: string; // client, company, individual, fund

  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string; // client_id or external_id

  @Column({ name: 'owner_name', type: 'varchar', length: 255, nullable: true })
  ownerName: string;

  @Column({ name: 'ownership_percentage', type: 'decimal', precision: 5, scale: 2, default: 100 })
  ownershipPercentage: number;

  @Column({ name: 'is_primary', type: 'boolean', default: false })
  isPrimary: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
