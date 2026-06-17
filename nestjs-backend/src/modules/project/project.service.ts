import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './project.entity';
import { ProjectAssignment } from './project-assignment.entity';
import { ProjectAssignmentHistory } from './project-assignment-history.entity';
import { CreateProjectDto, UpdateProjectDto, AssignUserDto, HandoverProjectDto } from './project.dto';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(ProjectAssignment)
    private readonly assignmentRepository: Repository<ProjectAssignment>,
    @InjectRepository(ProjectAssignmentHistory)
    private readonly historyRepository: Repository<ProjectAssignmentHistory>,
  ) {}

  async findAll(): Promise<Project[]> {
    return await this.projectRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<Project> {
    const proj = await this.projectRepository.findOneBy({ id });
    if (!proj) {
      throw new NotFoundException('Không tìm thấy thông tin dự án.');
    }
    return proj;
  }

  async create(dto: CreateProjectDto, creatorId: string): Promise<Project> {
    const existing = await this.projectRepository.findOneBy({ code: dto.code });
    if (existing) {
      throw new ConflictException('Mã dự án này đã tồn tại trên hệ thống.');
    }

    return await this.projectRepository.manager.transaction(async (manager) => {
      const proj = manager.create(Project, {
        code: dto.code,
        name: dto.name,
        description: dto.description,
        status: 'active',
        createdBy: creatorId,
      });
      const savedProj = await manager.save(Project, proj);

      if (dto.staffAssignments && dto.staffAssignments.length > 0) {
        for (const sa of dto.staffAssignments) {
          const assignment = manager.create(ProjectAssignment, {
            userId: sa.staffId,
            projectId: savedProj.id,
            roleInProject: sa.roleInProject,
            assignedBy: creatorId,
          });
          await manager.save(ProjectAssignment, assignment);

          // Log history audit logs
          const history = manager.create(ProjectAssignmentHistory, {
            projectId: savedProj.id,
            staffId: sa.staffId,
            action: 'ADD',
            previousRole: null,
            newRole: sa.roleInProject,
            reason: 'Khởi tạo và gán nhân sự trực thuộc dự án mới.',
            changedBy: creatorId,
          });
          await manager.save(ProjectAssignmentHistory, history);
        }
      }

      return savedProj;
    });
  }

  async update(id: string, dto: UpdateProjectDto): Promise<Project> {
    const proj = await this.findById(id);

    if (dto.name) proj.name = dto.name;
    if (dto.description) proj.description = dto.description;
    if (dto.status) proj.status = dto.status;

    return await this.projectRepository.save(proj);
  }

  async delete(id: string): Promise<void> {
    const proj = await this.findById(id);
    await this.projectRepository.remove(proj);
    // Cascade delete manual links on database layer
    await this.assignmentRepository.delete({ projectId: id });
  }

  /**
   * Links a user profile directly to a trust project with distinct roles
   */
  async assignUser(projectId: string, dto: AssignUserDto, assignerId: string): Promise<ProjectAssignment> {
    await this.findById(projectId); // verify project existence

    const existing = await this.assignmentRepository.findOneBy({
      userId: dto.userId,
      projectId,
    });

    if (existing) {
      existing.roleInProject = dto.roleInProject;
      existing.assignedBy = assignerId;
      existing.assignedAt = new Date();
      return await this.assignmentRepository.save(existing);
    }

    const assignment = this.assignmentRepository.create({
      userId: dto.userId,
      projectId,
      roleInProject: dto.roleInProject,
      assignedBy: assignerId,
    });

    return await this.assignmentRepository.save(assignment);
  }

  /**
   * Lists assignments
   */
  async getAssignments(projectId: string): Promise<ProjectAssignment[]> {
    return await this.assignmentRepository.find({
      where: { projectId },
      order: { assignedAt: 'DESC' },
    });
  }

  /**
   * Revoke assignments
   */
  async revokeUser(projectId: string, userId: string): Promise<void> {
    await this.assignmentRepository.delete({ projectId, userId });
  }

  /**
   * Add staff member to project with specified role and business reason
   */
  async addStaffToProject(
    projectId: string,
    staffId: string,
    role: 'manager' | 'analyst' | 'supporter',
    reason: string,
    userId: string,
  ): Promise<ProjectAssignment> {
    await this.findById(projectId); // verify project existence

    const existing = await this.assignmentRepository.findOneBy({ userId: staffId, projectId });
    if (existing) {
      throw new ConflictException('Nhân sự đã được phân công vào dự án này từ trước.');
    }

    const assignment = this.assignmentRepository.create({
      userId: staffId,
      projectId,
      roleInProject: role as any,
      assignedBy: userId,
    });
    const saved = await this.assignmentRepository.save(assignment);

    // Save history audit log
    const history = this.historyRepository.create({
      projectId,
      staffId,
      action: 'ADD',
      previousRole: null,
      newRole: role as any,
      reason,
      changedBy: userId,
    });
    await this.historyRepository.save(history);

    return saved;
  }

  /**
   * Update existing staff project role with reasoning
   */
  async updateStaffRole(
    projectId: string,
    staffId: string,
    newRole: 'manager' | 'analyst' | 'supporter',
    reason: string,
    userId: string,
  ): Promise<ProjectAssignment> {
    const existing = await this.assignmentRepository.findOneBy({ userId: staffId, projectId });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy bản ghi phân gán nhân sự tương ứng.');
    }

    const prevRole = existing.roleInProject;
    existing.roleInProject = newRole as any;
    existing.assignedBy = userId;
    existing.assignedAt = new Date();
    const saved = await this.assignmentRepository.save(existing);

    // Save history change
    const history = this.historyRepository.create({
      projectId,
      staffId,
      action: 'UPDATE_ROLE',
      previousRole: prevRole as any,
      newRole: newRole as any,
      reason,
      changedBy: userId,
    });
    await this.historyRepository.save(history);

    return saved;
  }

  /**
   * Remove staff member from project with reasoning
   */
  async removeStaffFromProject(
    projectId: string,
    staffId: string,
    reason: string,
    userId: string,
  ): Promise<void> {
    const existing = await this.assignmentRepository.findOneBy({ userId: staffId, projectId });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy bản ghi phân gán nhân sự tương ứng.');
    }

    const previousRole = existing.roleInProject;
    await this.assignmentRepository.remove(existing);

    // Save history change
    const history = this.historyRepository.create({
      projectId,
      staffId,
      action: 'REMOVE',
      previousRole: previousRole as any,
      newRole: null,
      reason,
      changedBy: userId,
    });
    await this.historyRepository.save(history);
  }

  /**
   * Handover project to a new team or external partner, clearing current internal assignments
   */
  async handoverProject(
    projectId: string,
    dto: HandoverProjectDto,
    userId: string,
  ): Promise<Project> {
    const proj = await this.findById(projectId);

    if (dto.handoverToPartnerId) {
      proj.handoverToPartnerId = dto.handoverToPartnerId;
      proj.handoverNote = dto.reason;
      proj.handoverAt = new Date();
      proj.handoverBy = userId;
      proj.handoverToTeam = ''; 
    } else if (dto.handoverToTeam) {
      proj.handoverToTeam = dto.handoverToTeam;
      proj.handoverNote = dto.reason;
      proj.handoverAt = new Date();
      proj.handoverBy = userId;
      proj.handoverToPartnerId = '';
    }

    const savedProject = await this.projectRepository.save(proj);

    // Clear active internal assignments and log their removals
    const activeAssignments = await this.assignmentRepository.findBy({ projectId });
    for (const as of activeAssignments) {
      await this.assignmentRepository.remove(as);
      
      const delHistory = this.historyRepository.create({
        projectId,
        staffId: as.userId,
        action: 'REMOVE',
        previousRole: as.roleInProject as any,
        newRole: null,
        reason: `Gỡ bỏ phân gán liên đới do dự án rẽ hướng bàn giao sang: ${dto.handoverToTeam ? 'Team ' + dto.handoverToTeam : 'Đối tác ngoài'}.`,
        changedBy: userId,
      });
      await this.historyRepository.save(delHistory);
    }

    // Assign new team if specified
    if (dto.newStaffAssignments && dto.newStaffAssignments.length > 0) {
      for (const sa of dto.newStaffAssignments) {
        const assignment = this.assignmentRepository.create({
          userId: sa.staffId,
          projectId,
          roleInProject: sa.role as any,
          assignedBy: userId,
        });
        await this.assignmentRepository.save(assignment);

        const addHist = this.historyRepository.create({
          projectId,
          staffId: sa.staffId,
          action: 'ADD',
          previousRole: null,
          newRole: sa.role as any,
          reason: `Phân gán nhân sự trực thuộc ranh giới bàn giao: ${dto.reason}`,
          changedBy: userId,
        });
        await this.historyRepository.save(addHist);
      }
    }

    // Save final handover event
    const handoverHist = this.historyRepository.create({
      projectId,
      staffId: null,
      partnerId: dto.handoverToPartnerId || null,
      action: 'HANDOVER',
      previousRole: null,
      newRole: null,
      reason: dto.reason,
      changedBy: userId,
    });
    await this.historyRepository.save(handoverHist);

    return savedProject;
  }

  /**
   * Get assignment histories
   */
  async getAssignmentHistory(projectId: string): Promise<ProjectAssignmentHistory[]> {
    return await this.historyRepository.find({
      where: { projectId },
      order: { changedAt: 'DESC' },
    });
  }
}
