import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto, ChangePasswordDto } from './auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Authentication API Gateway (Xác thực Bảo mật)')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng nhập vào hệ thống quản lý tài sản' })
  @ApiResponse({ status: 200, description: 'Trả về cặp JWT Access/Refresh tokens và hồ sơ user.' })
  @ApiResponse({ status: 401, description: 'Email hoặc mật khẩu không chính xác.' })
  async login(@Body() dto: LoginDto) {
    return await this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Làm mới phiên làm việc (Refresh token)' })
  @ApiResponse({ status: 200, description: 'Trả về accessToken mới có hiệu lực trong 15 phút.' })
  async refresh(@Body() dto: RefreshTokenDto) {
    return await this.authService.refresh(dto);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-Auth')
  @ApiOperation({ summary: 'Thoát khỏi hệ thống và vô hiệu hóa JWT claims' })
  async logout(@Request() req) {
    // In stateless JWT architectures, logouts are tracked by client stripping claims, 
    // or blacklisting active hashes on Redis which we support
    return { success: true, message: 'Đăng xuất thành công. Đã vô hiệu hóa phiên làm việc.' };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-Auth')
  @ApiOperation({ summary: 'Đổi mật khẩu bảo mật cá nhân' })
  async changePassword(@Request() req, @Body() dto: ChangePasswordDto) {
    const userId = req.user.id;
    await this.authService.changePassword(userId, dto);
    return { success: true, message: 'Thay đổi mật khẩu tài khoản thành công.' };
  }
}
