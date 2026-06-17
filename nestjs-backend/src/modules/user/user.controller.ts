import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permissions.decorator';

@ApiTags('Users Management (Quản lý Người Dùng)')
@ApiBearerAuth('JWT-Auth')
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @RequirePermission('user', 'read')
  @ApiOperation({ summary: 'Lấy toàn bộ danh sách người dùng hệ thống (Chỉ quản trị viên hoặc thanh tra)' })
  @ApiResponse({ status: 200, description: 'Trả về mảng người dùng.' })
  async getAll() {
    const list = await this.userService.findAll();
    // Scrub user password hashes out of responses
    return list.map(u => {
      const { passwordHash, ...safeUser } = u;
      return safeUser;
    });
  }

  @Get(':id')
  @RequirePermission('user', 'read')
  @ApiOperation({ summary: 'Lấy thông tin người dùng theo ID' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'Chi tiết người dùng.' })
  async getOne(@Param('id') id: string) {
    const { passwordHash, ...safeUser } = await this.userService.findById(id);
    return safeUser;
  }

  @Post()
  @RequirePermission('user', 'create')
  @ApiOperation({ summary: 'Tạo tài khoản người dùng mới (Gán quyền khởi tạo)' })
  @ApiResponse({ status: 201, description: 'Tài khoản được khởi tạo thành công.' })
  async create(@Body() dto: CreateUserDto) {
    const { passwordHash, ...safeUser } = await this.userService.create(dto);
    return safeUser;
  }

  @Put(':id')
  @RequirePermission('user', 'update')
  @ApiOperation({ summary: 'Cập nhật tài khoản, trạng thái hoặc nâng phân vai trò' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const { passwordHash, ...safeUser } = await this.userService.update(id, dto);
    return safeUser;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermission('user', 'delete')
  @ApiOperation({ summary: 'Xóa tài khoản người dùng khỏi hệ thống' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  async remove(@Param('id') id: string) {
    await this.userService.delete(id);
  }

  @Get(':id/permissions')
  @RequirePermission('user', 'read')
  @ApiOperation({ summary: 'Truy quét và kiểm tra ma trận quyền (Permissions) thực tế của User' })
  @ApiParam({ name: 'id', description: 'User UUID' })
  @ApiResponse({ status: 200, description: 'Trả về danh sách mảng quyền dạng [resource, action].' })
  async getPermissions(@Param('id') id: string) {
    const permissions = await this.userService.resolvePermissions(id);
    return { userId: id, permissions };
  }
}
