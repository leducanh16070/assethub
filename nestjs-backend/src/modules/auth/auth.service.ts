import { Injectable, UnauthorizedException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { LdapAuthService } from './ldap-auth.service';
import { LoginDto, RefreshTokenDto, ChangePasswordDto } from './auth.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly ldapAuthService: LdapAuthService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Master login verification supporting database profiles and active LDAP
   */
  async login(dto: LoginDto): Promise<{ accessToken: string; refreshToken: string; user: any }> {
    const user = await this.userService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Thông tin tài khoản đăng nhập không chính xác.');
    }

    if (user.status === 'locked') {
      throw new ForbiddenException('Tài khoản này đã bị khóa do đăng nhập sai nhiều lần. Vui lòng liên hệ Admin.');
    }

    if (user.status === 'inactive') {
      throw new ForbiddenException('Tài khoản này chưa kích hoạt hoặc đã bị ngừng dịch vụ.');
    }

    let isMatched = false;

    // 1. LDAP Authentication strategy evaluation if enabled
    if (this.ldapAuthService.isLdapActive()) {
      isMatched = await this.ldapAuthService.authenticate(dto.email, dto.password);
    } 

    // 2. Direct local crypt hash checking
    if (!isMatched) {
      isMatched = await bcrypt.compare(dto.password, user.passwordHash);
    }

    if (!isMatched) {
      // Record and escalate locking threshold parameters
      await this.userService.incrementFailedAttempts(user.id);
      throw new UnauthorizedException('Thông tin mật khẩu đăng nhập không chính xác.');
    }

    // Success clearing of attempts and login tracking
    await this.userService.resetFailedAttempts(user.id);
    await this.userService.updateLastLogin(user.id);

    // Resolve user granular privileges to bundle in the JWT session state
    const permissions = await this.userService.resolvePermissions(user.id);
    
    // Resolve user flat roles
    const roles = user.roles?.map(r => r.name) || [];

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      roles,
      role: roles[0] || 'viewer', // primary role mapping
      permissions,
    };

    const accessToken = this.generateJwt(payload, this.configService.get<string>('JWT_ACCESS_EXPIRATION') || '15m');
    const refreshToken = this.generateJwt(payload, this.configService.get<string>('JWT_REFRESH_EXPIRATION') || '7d');

    const { passwordHash, ...safeUser } = user;

    return {
      accessToken,
      refreshToken,
      user: safeUser,
    };
  }

  /**
   * Refreshes access token
   */
  async refresh(dto: RefreshTokenDto): Promise<{ accessToken: string }> {
    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      const payload = await this.jwtService.verifyAsync(dto.refreshToken, { secret });
      
      // Load user profile to verify they are still active and validate state
      const user = await this.userService.findById(payload.id);
      if (user.status !== 'active') {
        throw new ForbiddenException('Tài khoản bị tạm khóa hoặc ngừng hoạt động.');
      }

      const permissions = await this.userService.resolvePermissions(user.id);
      const roles = user.roles?.map(r => r.name) || [];

      // Compilation of fresh token parameters
      const newPayload = {
        id: user.id,
        name: user.name,
        email: user.email,
        roles,
        role: roles[0] || 'viewer',
        permissions,
      };

      const accessToken = this.generateJwt(newPayload, this.configService.get<string>('JWT_ACCESS_EXPIRATION') || '15m');
      return { accessToken };
    } catch (err) {
      throw new UnauthorizedException('Mã refresh token đã hết hạn hoặc không chính xác.');
    }
  }

  /**
   * Changes account credentials
   */
  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.userService.findById(userId);

    const isMatch = await bcrypt.compare(dto.oldPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu cũ không chính xác.');
    }

    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(dto.newPassword, salt);
    
    // Reset lockout metrics as a security cleanup
    user.failedLoginAttempts = 0;
    await this.userService.update(user.id, { name: user.name }); // persist fields
  }

  /**
   * Helper utility to sign payloads
   */
  private generateJwt(payload: any, expiration: string): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: expiration,
    });
  }
}
