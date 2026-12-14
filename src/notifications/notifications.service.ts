import { Injectable } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway.js';

@Injectable()
export class NotificationsService {
    constructor(private readonly gateway: NotificationsGateway) {}

    notifyUser(userId: string, notification: Record<string, unknown>): void {
        this.gateway.notifyUser(userId, notification);
    }
}
