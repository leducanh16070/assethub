import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Không tìm thấy token xác thực. Vui lòng đăng nhập.');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      throw new UnauthorizedException('Định dạng mã xác thực không hợp lệ (Yêu cầu Bearer token).');
    }

    const token = parts[1];

    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      const payload = await this.jwtService.verifyAsync(token, { secret });
      
      // Inject standard user credentials onto request block for downstream handlers
      request.user = payload;
      return true;
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Phiên làm việc đã hết hạn. Vui lòng làm mới token.');
      }
      throw new UnauthorizedException('Mã xác thực không hợp lệ.');
    }
  }
}
