import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
    OnGatewayConnection,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

@WebSocketGateway({
    namespace: '/notifications',
    cors: {
        origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    },
    })
    export class NotificationsGateway implements OnGatewayConnection {
    @WebSocketServer()
    private server!: Server;

    constructor(
        private readonly jwt: JwtService,
        private readonly config: ConfigService,
    ) {}

    async handleConnection(client: Socket): Promise<void> {
        const handshakeToken: unknown = client.handshake.auth?.token;
        const authorization = client.handshake.headers.authorization;
        const headerToken =
            typeof authorization === 'string' &&
            authorization.toLowerCase().startsWith('bearer ')
                ? authorization.slice(7).trim()
                : undefined;
        const token =
            typeof handshakeToken === 'string' ? handshakeToken : headerToken;

        if (typeof token !== 'string') {
        client.disconnect(true);
        return;
        }

        try {
        const payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
            secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
            algorithms: ['HS256'],
        });

        if (typeof payload.sub !== 'string') {
            client.disconnect(true);
            return;
        }

        client.data.userId = payload.sub;
        await client.join(`user:${payload.sub}`);
        } catch {
        client.disconnect(true);
        }
    }

    notifyUser(userId: string, notification: Record<string, unknown>): void {
        this.server.to(`user:${userId}`).emit('notification', notification);
    }
}
