import { Injectable } from '@nestjs/common';
import type { TechnicianProfile } from './technician.types.js';
import { TechniciansRepository } from './technicians.repository.js';

@Injectable()
export class InMemoryTechniciansRepository implements TechniciansRepository {
    private readonly technicians = new Map<string, TechnicianProfile>();
    
    async create(technician: TechnicianProfile): Promise<TechnicianProfile> {
        const savedTechnician = { ...technician };
        this.technicians.set(savedTechnician.userId, savedTechnician);
        return { ...savedTechnician };
    }
    async findByUserId(userId: string): Promise<TechnicianProfile | null> {
            const technician = this.technicians.get(userId);
            return technician ? { ...technician } : null;
    }
    async deleteByUserId(userId: string): Promise<boolean> {
        return this.technicians.delete(userId);
    }

    async findAll(): Promise<TechnicianProfile[]> {
        return Array.from(this.technicians.values()).map((technician) => ({
            ...technician,
        }));
    }
    
}