import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto.js';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { User } from '../users/user.types.js';
import type { UserRole } from '../users/user.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    return this.registerWithRole(dto, 'HOMEOWNER');
  }

  async registerTechnician(dto: RegisterDto) {
    return this.registerWithRole(dto, 'TECHNICIAN');
  }

  private async registerWithRole(
    dto: RegisterDto,
    role: Exclude<UserRole, 'ADMIN'>,
  ) {
    const existingUser = await this.users.findByEmail(dto.email);

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      role,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    const validPassword = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!user || !validPassword) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueTokens(user);
  }

  private async issueTokens(user: User) {
    const accessSecret = this.config.getOrThrow<string>('JWT_ACCESS_SECRET');
    const refreshSecret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { sub: user.id, email: user.email, role: user.role },
        { secret: accessSecret, expiresIn: '15m', algorithm: 'HS256' },
      ),
      this.jwt.signAsync(
        { sub: user.id },
        { secret: refreshSecret, expiresIn: '7d', algorithm: 'HS256' },
      ),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.users.setRefreshTokenHash(user.id, refreshTokenHash);

    return { accessToken, refreshToken };
  }

  private async validateRefreshToken(presentedToken: string): Promise<User> {
    const refreshSecret =
      this.config.getOrThrow<string>('JWT_REFRESH_SECRET');

    let payload: { sub?: unknown };

    try {
      payload = await this.jwt.verifyAsync<{ sub?: unknown }>(
        presentedToken,
        {
          secret: refreshSecret,
          algorithms: ['HS256'],
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (typeof payload.sub !== 'string') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.users.findById(payload.sub);

    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const matches = await bcrypt.compare(
      presentedToken,
      user.refreshTokenHash,
    );

    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return user;
  }

  async refresh(presentedToken: string) {
    const user = await this.validateRefreshToken(presentedToken);
    return this.issueTokens(user);
  }

  async logout(presentedToken: string) {
    const user = await this.validateRefreshToken(presentedToken);
    await this.users.setRefreshTokenHash(user.id, null);
    return { message: 'Logged out' };
  }
}
