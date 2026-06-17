import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  UpdateDateColumn, 
  OneToMany, 
  OneToOne, 
  Index 
} from 'typeorm';
import { Representative } from './representative.entity';
import { MajorShareholder } from './major-shareholder.entity';
import { DecisionMaking } from './decision-making.entity';

@Entity('clients')
@Index('idx_clients_code', ['clientCode'])
@Index('idx_clients_type', ['type'])
export class Client {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'client_code', type: 'varchar', length: 20, unique: true })
  clientCode: string;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName: string;

  @Column({ type: 'varchar', length: 20 })
  type: string; // individual, organization, family_office, trust, fund

  @Column({ name: 'tax_code', type: 'varchar', length: 50, nullable: true })
  taxCode: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  industry: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string;

  @Column({ name: 'relationship_manager_id', type: 'uuid', nullable: true })
  relationshipManagerId: string;

  @Column({ name: 'referring_partner_id', type: 'uuid', nullable: true })
  referringPartnerId: string;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Representative, (representative) => representative.client, { cascade: true })
  representatives: Representative[];

  @OneToMany(() => MajorShareholder, (shareholder) => shareholder.client, { cascade: true })
  majorShareholders: MajorShareholder[];

  @OneToOne(() => DecisionMaking, (decision) => decision.client, { cascade: true })
  decisionMaking: DecisionMaking;
}
