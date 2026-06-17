import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { LdapAuthService } from './ldap-auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException, ForbiddenException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let authService: AuthService;
  let userService: jest.Mocked<Partial<UserService>>;
  let ldapAuthService: jest.Mocked<Partial<LdapAuthService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;
  let configService: jest.Mocked<Partial<ConfigService>>;

  beforeEach(async () => {
    userService = {
      findByEmail: jest.fn(),
      incrementFailedAttempts: jest.fn(),
      resetFailedAttempts: jest.fn(),
      updateLastLogin: jest.fn(),
      resolvePermissions: jest.fn(),
    };

    ldapAuthService = {
      isLdapActive: jest.fn().mockReturnValue(false),
      authenticate: jest.fn(),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mock_token'),
    };

    configService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'JWT_ACCESS_EXPIRATION') return '15m';
        if (key === 'JWT_REFRESH_EXPIRATION') return '7d';
        if (key === 'JWT_SECRET') return 'mock_secret_key_of_32_characters';
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: userService },
        { provide: LdapAuthService, useValue: ldapAuthService },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('should raise UnauthorizedException when user does not exist', async () => {
    userService.findByEmail.mockResolvedValue(null);

    await expect(
      authService.login({ email: 'unknown@assethub.com', password: 'password' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should raise ForbiddenException when user account is locked', async () => {
    userService.findByEmail.mockResolvedValue({
      id: 'usr-id',
      email: 'locked@assethub.com',
      status: 'locked',
      passwordHash: 'hash',
    } as any);

    await expect(
      authService.login({ email: 'locked@assethub.com', password: 'password' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should grant access tokens on correct password match', async () => {
    const plainPass = 'admin123';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(plainPass, salt);

    const userMock = {
      id: 'usr-id',
      name: 'Admin Test',
      email: 'admin@assethub.com',
      status: 'active' as const,
      passwordHash: hash,
      roles: [{ name: 'admin' }],
    };

    userService.findByEmail.mockResolvedValue(userMock as any);
    userService.resolvePermissions.mockResolvedValue([['*', '*']]);

    const result = await authService.login({
      email: 'admin@assethub.com',
      password: plainPass,
    });

    expect(result).toHaveProperty('accessToken');
    expect(result).toHaveProperty('refreshToken');
    expect(result.user.email).toBe('admin@assethub.com');
    expect(userService.resetFailedAttempts).toHaveBeenCalledWith('usr-id');
  });
});
