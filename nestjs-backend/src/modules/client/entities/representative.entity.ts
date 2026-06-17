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

@Entity('representatives')
@Index('idx_representatives_client', ['clientId'])
export class Representative {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'client_id', type: 'uuid' })
  clientId: string;

  @ManyToOne(() => Client, (client) => client.representatives, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  position: string;

  @Column({ name: 'id_number', type: 'varchar', length: 50, nullable: true })
  idNumber: string;

  @Column({ name: 'id_issue_date', type: 'date', nullable: true })
  idIssueDate: Date;

  @Column({ name: 'id_issue_place', type: 'varchar', length: 255, nullable: true })
  idIssuePlace: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ name: 'is_legal_representative', type: 'boolean', default: false })
  isLegalRepresentative: boolean;

  @Column({ name: 'is_primary_decision_maker', type: 'boolean', default: false })
  isPrimaryDecisionMaker: boolean;

  @Column({ name: 'signature_file_url', type: 'text', nullable: true })
  signatureFileUrl: string;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
