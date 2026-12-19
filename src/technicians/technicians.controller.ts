import { ApiBearerAuth } from '@nestjs/swagger';
import {
    Body,
    Delete,
    Controller,
    Get,
    NotFoundException,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorator/roles.decorator.js';
import type { UserRole } from '../users/user.types.js';
import { CreateTechnicianProfileDto } from './dto/create-technician-profile.dto.js';
import { TechniciansService } from './technicians.service.js';
type AuthenticatedRequest = Request & {
    user: {
        sub: string;
        role: UserRole;
    };
};
@ApiBearerAuth()
@Controller('technicians')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TECHNICIAN', 'ADMIN')
export class TechniciansController {
    constructor(private readonly technicianService: TechniciansService) {}

    @Get('me')
    async getMe(@Req() request: AuthenticatedRequest) {
        const technician = await this.technicianService.findByUserId(request.user.sub);

        if (!technician) {
        throw new NotFoundException('Technician Profile not found');
        }

        return technician;
    }
    @Delete('profile')
    @Roles('TECHNICIAN')
    deleteMyProfile(@Req() request: AuthenticatedRequest) {
        return this.technicianService.deleteMyProfile(request.user.sub);
    }

    @Post('profile')
    async createProfile(
        @Req() request: AuthenticatedRequest,
        @Body() dto: CreateTechnicianProfileDto,
    ){
        return this.technicianService.createProfile(request.user.sub, dto);
    }
    @Get()
    @Roles('ADMIN')
    listAll(){
        return this.technicianService.listAll()
    }
}



