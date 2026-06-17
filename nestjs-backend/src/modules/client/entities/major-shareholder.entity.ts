import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  ManyToOne, 
  JoinColumn, 
  Index 
} from 'typeorm';
import { Client } from './client.entity';

@Entity('major_shareholders')
@Index('idx_major_shareholders_client', ['clientId'])
export class MajorShareholder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'client_id', type: 'uuid' })
  clientId: string;

  @ManyToOne(() => Client, (client) => client.majorShareholders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ name: 'shareholder_name', type: 'varchar', length: 255 })
  shareholderName: string;

  @Column({ name: 'shareholder_type', type: 'varchar', length: 20, nullable: true })
  shareholderType: string; // individual, organization

  @Column({ name: 'ownership_percentage', type: 'decimal', precision: 5, scale: 2 })
  ownershipPercentage: number;

  @Column({ name: 'invested_amount', type: 'decimal', precision: 20, scale: 2, nullable: true })
  investedAmount: number;

  @Column({ name: 'relationship_note', type: 'text', nullable: true })
  relationshipNote: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
