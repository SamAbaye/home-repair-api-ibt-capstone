import { ApiBearerAuth } from '@nestjs/swagger';
import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorator/roles.decorator.js';
import { CreateRepairRequestDto } from './dto/create-request.dto.js';
import { RequestsService } from './requests.service.js';

type AuthenticatedRequest = Request & {
    user: {
        sub: string;
    };
};

@ApiBearerAuth()
@Controller('requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RequestsController {
    constructor(private readonly requestsService: RequestsService) {}

    @Post()
    @Roles('HOMEOWNER')
    create(
        @Req() request: AuthenticatedRequest,
        @Body() dto: CreateRepairRequestDto,
    ) {
        return this.requestsService.createRequest(request.user.sub, dto);
    }

    @Get('mine')
    @Roles('HOMEOWNER')
    getMine(@Req() request: AuthenticatedRequest) {
        return this.requestsService.getMyRequests(request.user.sub);
    }

    @Get()
    @Roles('ADMIN')
    getAll() {
        return this.requestsService.getAllRequests();
    }
    @Get(':id')
    @Roles('HOMEOWNER')
    getOne(
        @Param('id') id: string,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.requestsService.getMyRequestById(id, request.user.sub);
    }
    @Patch(':id/cancel')
    @Roles('HOMEOWNER')
    cancel(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    ) {
    return this.requestsService.cancelRequest(id, request.user.sub);
    }
}

