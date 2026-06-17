import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: 'active' | 'archived';

  @Column({ name: 'created_by', type: 'varchar', nullable: true })
  createdBy: string;

  @Column({ name: 'handover_to_team', type: 'text', nullable: true })
  handoverToTeam?: string;

  @Column({ name: 'handover_to_partner_id', type: 'varchar', length: 50, nullable: true })
  handoverToPartnerId?: string;

  @Column({ name: 'handover_note', type: 'text', nullable: true })
  handoverNote?: string;

  @Column({ name: 'handover_at', type: 'timestamp', nullable: true })
  handoverAt?: Date;

  @Column({ name: 'handover_by', type: 'varchar', length: 50, nullable: true })
  handoverBy?: string;

  @CreateDateColumn({ name: 'created_at' })
  @Index('idx_projects_created_at')
  createdAt: Date;
}
