import { ApiBearerAuth } from '@nestjs/swagger';
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorator/roles.decorator.js';
import { RepairAdviceDto } from './dto/repair-advice.dto.js';
import { RepairAdviceService } from './repair-advice.service.js';

@ApiBearerAuth()
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HOMEOWNER', 'TECHNICIAN')
export class RepairAdviceController {
    constructor(private readonly repairAdvice: RepairAdviceService) {}

    @Post('repair-advice')
    getAdvice(@Body() dto: RepairAdviceDto) {
        return this.repairAdvice.getAdvice(dto);
    }
}
