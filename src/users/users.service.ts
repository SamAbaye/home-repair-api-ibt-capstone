import { Injectable } from '@nestjs/common';
import { User, UserRole } from './user.types.js';
import { randomUUID } from 'node:crypto';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) {}

    findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findByEmail(email);
}

    findById(id: string): Promise<User | null> {
        return this.usersRepository.findById(id);
    }
    create(data: {
        name: string;
        email: string;
        passwordHash: string;
        role?: UserRole;

    }): Promise<User> {
        const user: User = {
            id: randomUUID(),
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            passwordHash: data.passwordHash,
            role: data.role ?? 'HOMEOWNER',
            refreshTokenHash: null,
            createdAt: new Date(),
        };
        
        return this.usersRepository.create(user)
    }
    async setRefreshTokenHash(id: string, hash: string | null): Promise<void> {
        return this.usersRepository.setRefreshTokenHash(id, hash);
    }
}
