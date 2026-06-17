import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  Index 
} from 'typeorm';

@Entity('ownership_network')
@Index('idx_ownership_network_parent', ['parentEntityId'])
@Index('idx_ownership_network_child', ['childEntityId'])
export class OwnershipNetwork {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'parent_entity_id', type: 'uuid' })
  parentEntityId: string; // client_id or asset_id

  @Column({ name: 'parent_entity_type', type: 'varchar', length: 20, nullable: true })
  parentEntityType: string; // client, asset

  @Column({ name: 'child_entity_id', type: 'uuid' })
  childEntityId: string;

  @Column({ name: 'child_entity_type', type: 'varchar', length: 20, nullable: true })
  childEntityType: string; // client, asset

  @Column({ name: 'ownership_percentage', type: 'decimal', precision: 5, scale: 2, nullable: true })
  ownershipPercentage: number;

  @Column({ name: 'relationship_type', type: 'varchar', length: 50, nullable: true })
  relationshipType: string; // owns, invests, controls, influences

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
