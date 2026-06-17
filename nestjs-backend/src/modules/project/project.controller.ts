import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ProjectService } from './project.service';
import { 
  CreateProjectDto, 
  UpdateProjectDto, 
  AssignUserDto, 
  AddProjectAssignmentDto, 
  UpdateProjectAssignmentDto, 
  RemoveProjectAssignmentDto, 
  HandoverProjectDto 
} from './project.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';

@ApiTags('Projects Trust Portfolios (Quản lý Dự án & Quỹ Ủy Thác)')
@ApiBearerAuth('JWT-Auth')
@Controller('projects')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  @RequirePermission('project', 'read')
  @ApiOperation({ summary: 'Lấy danh sách dự án / quỹ ủy thác trong hệ thống' })
  @ApiResponse({ status: 200, description: 'Danh sách các dự án.' })
  async getAll() {
    return await this.projectService.findAll();
  }

  @Get(':id')
  @RequirePermission('project', 'read')
  @ApiOperation({ summary: 'Lấy thông tin hiển thị chi tiết của một dự án' })
  @ApiParam({ name: 'id', description: 'Project UUID' })
  async getOne(@Param('id') id: string) {
    return await this.projectService.findById(id);
  }

  @Post()
  @RequirePermission('project', 'create')
  @ApiOperation({ summary: 'Tạo dự án / quỹ ủy thác mới (Hạn chế Admin/Project Manager)' })
  @ApiResponse({ status: 201, description: 'Khởi chạy dự án thành công.' })
  async create(@Request() req, @Body() dto: CreateProjectDto) {
    const userId = req.user.id;
    return await this.projectService.create(dto, userId);
  }

  @Put(':id')
  @RequirePermission('project', 'update')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Cập nhật nội dung mô tả hoặc lưu trữ trạng thái dự án' })
  async update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return await this.projectService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('project', 'delete')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Xóa vĩnh viễn danh mục dự án' })
  async remove(@Param('id') id: string) {
    await this.projectService.delete(id);
  }

  @Post(':id/assign')
  @RequirePermission('project', 'assign')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Ủy nhiệm / Phân quyền cán bộ và thành viên vào quản lý dự án' })
  @ApiResponse({ status: 201, description: 'Phân quyền thành công.' })
  async assignUser(@Request() req, @Param('id') projectId: string, @Body() dto: AssignUserDto) {
    const creatorId = req.user.id;
    return await this.projectService.assignUser(projectId, dto, creatorId);
  }

  @Get(':id/assignments')
  @RequirePermission('project', 'read')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Lấy danh sách các cán bộ tham gia quản lý danh mục này này' })
  async getAssignments(@Param('id') projectId: string) {
    return await this.projectService.getAssignments(projectId);
  }

  @Delete(':id/assign/:userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('project', 'assign')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiParam({ name: 'userId', description: 'User UUID needing revocation' })
  @ApiOperation({ summary: 'Hủy quyền cán bộ tham gia vận hành danh mục' })
  async revokeUser(@Param('id') projectId: string, @Param('userId') userId: string) {
    await this.projectService.revokeUser(projectId, userId);
  }

  @Post(':id/assignments')
  @RequirePermission('project', 'assign')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Thêm nhân sự mới vào quản lý dự án' })
  async addStaff(@Request() req, @Param('id') projectId: string, @Body() dto: AddProjectAssignmentDto) {
    const operatorId = req.user.id;
    return await this.projectService.addStaffToProject(projectId, dto.staffId, dto.role, dto.reason, operatorId);
  }

  @Put(':id/assignments')
  @RequirePermission('project', 'assign')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Cập nhật lại quyền định danh vai trò của nhân sự dự án' })
  async updateStaffRole(@Request() req, @Param('id') projectId: string, @Body() dto: UpdateProjectAssignmentDto) {
    const operatorId = req.user.id;
    return await this.projectService.updateStaffRole(projectId, dto.staffId, dto.newRole, dto.reason, operatorId);
  }

  @Delete(':id/assignments')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('project', 'assign')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Gỡ phân gán nhân sự kèm giải trình' })
  async removeStaff(
    @Request() req,
    @Param('id') projectId: string,
    @Query('staffId') staffId: string,
    @Query('reason') reason: string,
  ) {
    const operatorId = req.user.id;
    await this.projectService.removeStaffFromProject(projectId, staffId, reason || 'Giải phóng nhiệm vụ dự án.', operatorId);
  }

  @Post(':id/handover')
  @RequirePermission('project', 'update')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Thực hiện bàn giao dự án sang ban điều phối mới hoặc đối tác liên hợp' })
  async handover(@Request() req, @Param('id') projectId: string, @Body() dto: HandoverProjectDto) {
    const operatorId = req.user.id;
    return await this.projectService.handoverProject(projectId, dto, operatorId);
  }

  @Get(':id/history')
  @RequirePermission('project', 'read')
  @ApiParam({ name: 'id', description: 'Project UUID' })
  @ApiOperation({ summary: 'Lấy dòng lịch sử và biên bản chuyển đổi phân gán nhân sự' })
  async getHistory(@Param('id') projectId: string) {
    return await this.projectService.getAssignmentHistory(projectId);
  }
}
