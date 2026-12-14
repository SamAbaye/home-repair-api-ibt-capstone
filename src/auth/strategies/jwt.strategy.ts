import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { UserRole } from '../../users/user.types.js';

function isUserRole(value: unknown): value is UserRole {
    return (
        value === 'HOMEOWNER' ||
        value === 'TECHNICIAN' ||
        value === 'ADMIN'
    );
    }

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(config: ConfigService) {
        super({
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        ignoreExpiration: false,
        secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        algorithms: ['HS256'],
        });
    }

    validate(payload: { sub?: unknown; email?: unknown; role?: unknown }) {
        if (
        typeof payload.sub !== 'string' ||
        typeof payload.email !== 'string' ||
        !isUserRole(payload.role)
        ) {
        throw new UnauthorizedException('Invalid access token');
        }

        return {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
        };
    }
}