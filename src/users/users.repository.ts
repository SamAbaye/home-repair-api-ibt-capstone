import { User } from './user.types.js';

export abstract class UsersRepository {
    abstract create(user: User): Promise<User>;
    abstract findByEmail(email: string): Promise<User | null>;
    abstract findById(id: string): Promise<User | null>;
    abstract setRefreshTokenHash(id: string, hash: string | null): Promise<void>;
}
