import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import type { User } from '../users/user.types.js';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: {} },
        { provide: JwtService, useValue: {} },
        { provide: ConfigService, useValue: {} },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('rotates refresh tokens and rejects a token after rotation or logout', async () => {
    const user: User = {
      id: 'user-1',
      name: 'Refresh Test',
      email: 'refresh-test@example.test',
      passwordHash: await bcrypt.hash('TestPassword123!', 4),
      refreshTokenHash: null,
      role: 'HOMEOWNER',
      createdAt: new Date(),
    };

    const users = {
      findByEmail: async () => user,
      findById: async () => user,
      setRefreshTokenHash: async (_id: string, hash: string | null) => {
        user.refreshTokenHash = hash;
      },
    } as unknown as UsersService;
    const config = {
      getOrThrow: (key: string) => {
        if (key === 'JWT_ACCESS_SECRET') return 'test-access-secret';
        if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret';
        throw new Error(`Unexpected config key: ${key}`);
      },
    } as unknown as ConfigService;
    const auth = new AuthService(users, new JwtService({}), config);

    const initialTokens = await auth.login(user.email, 'TestPassword123!');
    const rotatedTokens = await auth.refresh(initialTokens.refreshToken);

    expect(rotatedTokens.refreshToken).not.toBe(initialTokens.refreshToken);
    await expect(auth.refresh(initialTokens.refreshToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    const nextTokens = await auth.refresh(rotatedTokens.refreshToken);
    await auth.logout(nextTokens.refreshToken);

    await expect(auth.refresh(nextTokens.refreshToken)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
