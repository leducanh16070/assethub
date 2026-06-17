import { 
  Entity, 
  Column, 
  PrimaryGeneratedColumn, 
  CreateDateColumn, 
  OneToOne, 
  JoinColumn, 
  Index 
} from 'typeorm';
import { Client } from './client.entity';

@Entity('decision_making')
@Index('idx_decision_making_client', ['clientId'])
export class DecisionMaking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'client_id', type: 'uuid' })
  clientId: string;

  @OneToOne(() => Client, (client) => client.decisionMaking, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @Column({ name: 'structure_type', type: 'varchar', length: 50, nullable: true })
  structureType: string; // individual, board, committee, family

  @Column({ name: 'primary_decision_maker_id', type: 'uuid', nullable: true })
  primaryDecisionMakerId: string;

  @Column({ name: 'secondary_decision_maker_id', type: 'uuid', nullable: true })
  secondaryDecisionMakerId: string;

  @Column({ name: 'approval_limit', type: 'decimal', precision: 20, scale: 2, nullable: true })
  approvalLimit: number;

  @Column({ name: 'requires_board_approval', type: 'boolean', default: false })
  requiresBoardApproval: boolean;

  @Column({ name: 'requires_shareholder_approval', type: 'boolean', default: false })
  requiresShareholderApproval: boolean;

  @Column({ name: 'voting_threshold', type: 'decimal', precision: 5, scale: 2, nullable: true })
  votingThreshold: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'effective_date', type: 'date', nullable: true })
  effectiveDate: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
