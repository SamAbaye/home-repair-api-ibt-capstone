import { Module } from '@nestjs/common';
import { TechniciansService } from './technicians.service.js';
import { TechniciansController } from './technicians.controller.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { TechniciansRepository } from './technicians.repository.js';
import { InMemoryTechniciansRepository } from './in-memory-technicians.repository.js';

@Module({
  providers: [
    TechniciansService,
    JwtAuthGuard, 
    RolesGuard,
    {
      provide: TechniciansRepository,
      useClass: InMemoryTechniciansRepository,
    },
  ],
  controllers: [TechniciansController],
})
export class TechniciansModule {}
