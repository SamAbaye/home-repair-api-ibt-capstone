import { ApiBearerAuth } from '@nestjs/swagger';
import {
    Controller,
    Get,
    NotFoundException,
    Req,
    UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { UserRole } from './user.types.js';
import { UsersService } from './users.service.js';

type AuthenticatedRequest = Request & {
    user: {
        sub: string;
        email: string;
        role: UserRole;
    };
};

@ApiBearerAuth()
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getMe(@Req() request: AuthenticatedRequest) {
        const user = await this.usersService.findById(request.user.sub);

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        };
    }
}
