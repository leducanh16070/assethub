import { Injectable, CanActivate, ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StaffAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Không tìm thấy token tuyển sinh Staff. Vui lòng đăng nhập.');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      throw new UnauthorizedException('Định dạng mã xác thực không hợp lệ (Yêu cầu Bearer token).');
    }

    const token = parts[1];

    try {
      const secret = this.configService.get<string>('JWT_SECRET') || 'default_secret_for_signing_tokens';
      const payload = await this.jwtService.verifyAsync(token, { secret });
      
      const roles = payload.roles || [];
      const primaryRole = payload.role;
      
      const allowedStaffRoles = ['project_manager', 'analyst', 'compliance', 'hr', 'viewer'];
      const hasStaffRole = allowedStaffRoles.some(r => roles.includes(r)) || allowedStaffRoles.includes(primaryRole);
      
      if (!hasStaffRole) {
        throw new ForbiddenException('Tài khoản không có quyền truy cập Cổng thông tin nội bộ nhân sự.');
      }

      // Bind payload and metadata on request
      request.user = payload;
      request.staffId = payload.staffId || payload.sub;
      request.userRole = primaryRole;
      
      return true;
    } catch (err) {
      if (err instanceof ForbiddenException) {
        throw err;
      }
      throw new UnauthorizedException('Phiên làm việc lỗi hoặc token đã hết hạn.');
    }
  }
}
