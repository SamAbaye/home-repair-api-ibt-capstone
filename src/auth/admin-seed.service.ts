import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AdminSeedService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = this.config.get<string>('ADMIN_EMAIL')?.trim();
    const password = this.config.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      this.logger.warn(
        'ADMIN_EMAIL or ADMIN_PASSWORD is unset; no bootstrap admin was created',
      );
      return;
    }

    if (password.length < 16) {
      throw new Error('ADMIN_PASSWORD must be at least 16 characters');
    }

    const existingUser = await this.users.findByEmail(email);

    if (existingUser) {
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await this.users.create({
      name: 'Project Administrator',
      email,
      passwordHash,
      role: 'ADMIN',
    });

    this.logger.log('Bootstrap administrator account created');
  }
}
