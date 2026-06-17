import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('project_assignment_history')
@Index('idx_project_assignment_history_proj_id', ['projectId'])
export class ProjectAssignmentHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'project_id', type: 'varchar', length: 50 })
  projectId: string;

  @Column({ name: 'staff_id', type: 'varchar', length: 50, nullable: true })
  staffId: string;

  @Column({ name: 'partner_id', type: 'varchar', length: 50, nullable: true })
  partnerId: string;

  @Column({ type: 'varchar', length: 50 })
  action: 'ADD' | 'REMOVE' | 'UPDATE_ROLE' | 'HANDOVER';

  @Column({ name: 'previous_role', type: 'varchar', length: 50, nullable: true })
  previousRole?: 'manager' | 'analyst' | 'supporter';

  @Column({ name: 'new_role', type: 'varchar', length: 50, nullable: true })
  newRole?: 'manager' | 'analyst' | 'supporter';

  @Column({ type: 'text' })
  reason: string;

  @Column({ name: 'changed_by', type: 'varchar', length: 50, nullable: true })
  changedBy: string;

  @CreateDateColumn({ name: 'changed_at' })
  changedAt: Date;
}
