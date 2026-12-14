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
import { UpdateTaskStatusDto } from './dto/update-task-status.dto.js';
import { TasksService } from './tasks.service.js';

type AuthenticatedRequest = Request & {
    user: { sub: string };
};

@ApiBearerAuth()
@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
    constructor(private readonly tasksService: TasksService) {}

    @Post('quotes/:quoteId')
    @Roles('TECHNICIAN')
    createFromAcceptedQuote(
        @Param('quoteId') quoteId: string,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.tasksService.createFromAcceptedQuote(quoteId, request.user.sub);
    }

    @Get('mine')
    @Roles('TECHNICIAN')
    getMine(@Req() request: AuthenticatedRequest) {
        return this.tasksService.getMyTasks(request.user.sub);
    }

    @Get('request/:requestId')
    @Roles('HOMEOWNER')
    getForRequest(
        @Param('requestId') requestId: string,
        @Req() request: AuthenticatedRequest,
    ) {
        return this.tasksService.getTasksForMyRequest(requestId, request.user.sub);
    }

    @Get()
    @Roles('ADMIN')
    getAll() {
        return this.tasksService.getAllTasks();
    }

    @Patch(':taskId/status')
    @Roles('TECHNICIAN')
    updateStatus(
        @Param('taskId') taskId: string,
        @Req() request: AuthenticatedRequest,
        @Body() dto: UpdateTaskStatusDto,
    ) {
        return this.tasksService.updateTaskStatus(
        taskId,
        request.user.sub,
        dto.status,
        );
    }
}
