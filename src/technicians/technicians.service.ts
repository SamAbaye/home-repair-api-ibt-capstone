import { ConflictException, Injectable } from '@nestjs/common';
import { TechniciansRepository } from './technicians.repository.js';
import { TechnicianProfile } from './technician.types.js';

@Injectable()
export class TechniciansService {
    constructor(private readonly techniciansRepository: TechniciansRepository) {}

    async createProfile(
            userId: string,
            data: {
            skills: string[];
            bio: string;
            serviceArea: string;
        }): Promise<TechnicianProfile> {
            const existingProfile = await this.techniciansRepository.findByUserId(userId);

            if (existingProfile) {
                throw new ConflictException('Technician profile already exists');
            }

            const tecnician: TechnicianProfile = {
                userId,
                skills: data.skills,
                bio: data.bio,
                serviceArea: data.serviceArea,
                createdAt: new Date(),
            };
            return this.techniciansRepository.create(tecnician)
        }
        findByUserId(userId: string): Promise<TechnicianProfile | null> {
                return this.techniciansRepository.findByUserId(userId);
        }
        
        listAll(): Promise<TechnicianProfile []> {
            return this.techniciansRepository.findAll()
        }
}
