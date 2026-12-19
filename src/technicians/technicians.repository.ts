import type { TechnicianProfile } from './technician.types.js';

export abstract class TechniciansRepository {
    abstract create(profile: TechnicianProfile): Promise<TechnicianProfile>;
    abstract findByUserId(userId: string): Promise<TechnicianProfile | null>;
    abstract findAll(): Promise<TechnicianProfile[]>;
    abstract deleteByUserId(userId: string): Promise<boolean>;
}
