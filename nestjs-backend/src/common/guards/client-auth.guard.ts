import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ClientAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Không tìm thấy token tuyển sinh Client. Vui lòng đăng nhập.');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      throw new UnauthorizedException('Định dạng mã xác thực không hợp lệ (Yêu cầu Bearer token).');
    }

    const token = parts[1];

    try {
      const secret = this.configService.get<string>('JWT_SECRET') || 'default_secret_for_signing_tokens';
      const payload = await this.jwtService.verifyAsync(token, { secret });
      
      // Check if user has role "client"
      const roles = payload.roles || [];
      const primaryRole = payload.role;
      if (!roles.includes('client') && primaryRole !== 'client') {
        throw new UnauthorizedException('Tài khoản không có quyền truy cập Cổng thông tin khách hàng.');
      }

      // Bind payload and clientId on request
      request.user = payload;
      request.clientId = payload.clientId || 'client-demo';
      
      return true;
    } catch (err) {
      throw new UnauthorizedException('Phiên làm việc lỗi hoặc token đã hết hạn.');
    }
  }
}
