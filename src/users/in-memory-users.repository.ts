import { Injectable } from '@nestjs/common';
import { User } from './user.types.js';
import { UsersRepository } from './users.repository.js';

@Injectable()
export class InMemoryUsersRepository implements UsersRepository {
    private readonly users = new Map<string, User>();

    async create(user: User): Promise<User> {
        const savedUser = { ...user };
        this.users.set(savedUser.id, savedUser);
        return { ...savedUser };
    }

    async findByEmail(email: string): Promise<User | null> {
        const normalizedEmail = email.trim().toLowerCase();

        for (const user of this.users.values()) {
        if (user.email.trim().toLowerCase() === normalizedEmail) {
            return { ...user };
        }
        }

        return null;
    }

    async findById(id: string): Promise<User | null> {
        const user = this.users.get(id);
        return user ? { ...user } : null;
    }

    async setRefreshTokenHash(
        id: string,
        hash: string | null,
        ): Promise<void> {
            const user = this.users.get(id);
        
            if (user) {
            this.users.set(id, {
                ...user,
                refreshTokenHash: hash,
            });
            }
        }
}
