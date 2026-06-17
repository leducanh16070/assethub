import { IsString, IsNotEmpty, IsEnum, IsOptional, IsUUID, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ProjectStaffAssignment {
  @ApiProperty({ description: 'UUID của nhân sự', example: 'e360b0f6-9fcf-49b8-bfe2-4cb10efde6a7' })
  @IsUUID()
  @IsNotEmpty()
  staffId: string;

  @ApiProperty({ description: 'Vai trò trong dự án', enum: ['manager', 'analyst', 'supporter'] })
  @IsEnum(['manager', 'analyst', 'supporter'])
  @IsNotEmpty()
  roleInProject: 'manager' | 'analyst' | 'supporter';
}

export class CreateProjectDto {
  @ApiProperty({ description: 'Mã định danh viết tắt của dự án', example: 'PROJ-VCAP' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ description: 'Tên hiển thị đầy đủ của dự án', example: 'Quỹ đầu tư V-Capital' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Mô tả chi tiết tôn chỉ hoạt động', example: 'Dự án đầu tư mạo hiểm công nghệ của gia tộc.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Danh sách vị trí nhân sự gán ban đầu', type: [ProjectStaffAssignment], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectStaffAssignment)
  @IsOptional()
  staffAssignments?: ProjectStaffAssignment[];
}

export class UpdateProjectDto {
  @ApiProperty({ description: 'Tên hiển thị đầy đủ', example: 'Quỹ đầu tư V-Capital VIP', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Mô tả chi tiết', example: 'Dự án đầu tư mạo hiểm công nghệ cải tiến.', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Trạng thái hoạt động', enum: ['active', 'archived'], required: false })
  @IsEnum(['active', 'archived'])
  @IsOptional()
  status?: 'active' | 'archived';
}

export class AssignUserDto {
  @ApiProperty({ description: 'UUID của người dùng muốn liên kết', example: 'e360b0f6-9fcf-49b8-bfe2-4cb10efde6a7' })
  @IsUUID('4', { message: 'Định dạng mã user_id phải là chuỗi UUID v4 hợp lệ.' })
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'Phân vai trò nhân sự trong dự án', enum: ['manager', 'analyst', 'supporter'] })
  @IsEnum(['manager', 'analyst', 'supporter'])
  @IsNotEmpty()
  roleInProject: 'manager' | 'analyst' | 'supporter';
}

export class ProjectStaffAssignment {
  @ApiProperty({ description: 'UUID của nhân sự', example: 'e360b0f6-9fcf-49b8-bfe2-4cb10efde6a7' })
  @IsUUID()
  @IsNotEmpty()
  staffId: string;

  @ApiProperty({ description: 'Phân vai trò nhân sự trong dự án', enum: ['manager', 'analyst', 'supporter'] })
  @IsEnum(['manager', 'analyst', 'supporter'])
  @IsNotEmpty()
  role: 'manager' | 'analyst' | 'supporter';
}

export class UpdateProjectAssignmentDto {
  @ApiProperty({ description: 'UUID của dự án', example: 'e360b0f6-9fcf-49b8-bfe2-4cb10efde6a7' })
  @IsUUID()
  @IsNotEmpty()
  projectId: string;

  @ApiProperty({ description: 'UUID của nhân sự', example: 'e360b0f6-9fcf-49b8-bfe2-4cb10efde6a7' })
  @IsUUID()
  @IsNotEmpty()
  staffId: string;

  @ApiProperty({ description: 'Vai trò mới của nhân sự', enum: ['manager', 'analyst', 'supporter'], required: false })
  @IsOptional()
  @IsEnum(['manager', 'analyst', 'supporter'])
  newRole?: 'manager' | 'analyst' | 'supporter';

  @ApiProperty({ description: 'Lý do thay đổi', example: 'Điều chuyển phân vùng dự án' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class RemoveProjectAssignmentDto {
  @ApiProperty({ description: 'UUID của dự án' })
  @IsUUID()
  @IsNotEmpty()
  projectId: string;

  @ApiProperty({ description: 'UUID của nhân sự' })
  @IsUUID()
  @IsNotEmpty()
  staffId: string;

  @ApiProperty({ description: 'Lý do gỡ bỏ' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class AddProjectAssignmentDto {
  @ApiProperty({ description: 'UUID của dự án' })
  @IsUUID()
  @IsNotEmpty()
  projectId: string;

  @ApiProperty({ description: 'UUID của nhân sự' })
  @IsUUID()
  @IsNotEmpty()
  staffId: string;

  @ApiProperty({ description: 'Vai trò trong dự án', enum: ['manager', 'analyst', 'supporter'] })
  @IsEnum(['manager', 'analyst', 'supporter'])
  @IsNotEmpty()
  role: 'manager' | 'analyst' | 'supporter';

  @ApiProperty({ description: 'Lý do thêm vào dự án' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class HandoverProjectDto {
  @ApiProperty({ description: 'UUID của dự án' })
  @IsUUID()
  @IsNotEmpty()
  projectId: string;

  @ApiProperty({ description: 'Danh sách nhân sự phân bổ mới thay thế', type: [ProjectStaffAssignment], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectStaffAssignment)
  newStaffAssignments?: ProjectStaffAssignment[];

  @ApiProperty({ description: 'Tên Đội ngũ nhận bàn giao (nếu bàn giao theo team)', required: false })
  @IsOptional()
  @IsString()
  handoverToTeam?: string;

  @ApiProperty({ description: 'UUID của đối tác nhận bàn giao (nếu bàn giao cho đối tác ngoài)', required: false })
  @IsOptional()
  @IsUUID()
  handoverToPartnerId?: string;

  @ApiProperty({ description: 'Nội dung biên bản cuộc họp bàn giao / Ghi chú bàn giao' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
