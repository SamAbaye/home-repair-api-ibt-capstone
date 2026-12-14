import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorator/roles.decorator.js';
import type { UserRole } from '../../users/user.types.js';

function isUserRole(value: unknown): value is UserRole {
    return value === 'HOMEOWNER' || value === 'TECHNICIAN' || value === 'ADMIN';
}

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
        ROLES_KEY,
        [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles?.length) {
        return true;
    }

    const request = context
        .switchToHttp()
        .getRequest<{ user?: { role?: unknown } }>();

    const userRole = request.user?.role;

    return isUserRole(userRole) && requiredRoles.includes(userRole);
    }
}
