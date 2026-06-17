import { Entity, Column, PrimaryColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('project_assignments')
@Index('idx_project_assignments_user_id', ['userId'])
export class ProjectAssignment {
  @PrimaryColumn({ name: 'user_id', type: 'varchar' })
  userId: string;

  @PrimaryColumn({ name: 'project_id', type: 'varchar' })
  projectId: string;

  @Column({ name: 'role_in_project', type: 'varchar', length: 50, default: 'analyst' })
  roleInProject: 'manager' | 'analyst' | 'supporter';

  @Column({ name: 'assigned_by', type: 'varchar', nullable: true })
  assignedBy: string;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;
}
