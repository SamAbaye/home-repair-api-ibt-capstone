import { Module } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { RepairAdviceController } from './repair-advice.controller.js';
import { RepairAdviceService } from './repair-advice.service.js';

@Module({
    controllers: [RepairAdviceController],
    providers: [RepairAdviceService, JwtAuthGuard, RolesGuard],
})
export class AiRepairModule {}
