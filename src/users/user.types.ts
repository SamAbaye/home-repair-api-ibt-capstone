
export type UserRole = 'HOMEOWNER' | 'TECHNICIAN' | 'ADMIN';

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    refreshTokenHash: string | null;
    role: UserRole;
    createdAt: Date;
}