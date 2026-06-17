import { IsString, IsEmail, IsEnum, IsOptional, IsArray, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: 'Họ và tên người dùng', example: 'Nguyễn Văn Minh' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Email duy nhất', example: 'minh.nguyen@assethub.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Mật khẩu khởi tạo (tối thiểu 6 ký tự)', example: 'SecureP@ss123' })
  @IsString()
  @MinLength(6, { message: 'Mật khẩu phải tối thiểu có 6 ký tự.' })
  password: string;

  @ApiProperty({ description: 'Danh sách tên roles muốn gán', example: ['analyst'], required: false })
  @IsArray()
  @IsOptional()
  roles?: string[];
}

export class UpdateUserDto {
  @ApiProperty({ description: 'Cập nhật tên hiển thị', example: 'Nguyễn Văn Minh (Hành Chính)', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ description: 'Cập nhật trạng thái tài khoản', enum: ['active', 'inactive', 'locked'], required: false })
  @IsEnum(['active', 'inactive', 'locked'])
  @IsOptional()
  status?: 'active' | 'inactive' | 'locked';

  @ApiProperty({ description: 'Cập nhật danh sách quyền trực thuộc', example: ['project_manager'], required: false })
  @IsArray()
  @IsOptional()
  roles?: string[];
}

export class AssignRolesDto {
  @ApiProperty({ description: 'Danh sách các ID của Roles', example: [1, 3] })
  @IsArray()
  roleIds: number[];
}
