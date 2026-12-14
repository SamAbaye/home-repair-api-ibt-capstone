import { Module } from '@nestjs/common';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';
import { RequestsRepository } from './requests.repository.js';
import { InMemoryRequestsRepository } from './in-memory-requests.repository.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';

@Module({
    providers: [
      RequestsService,
      JwtAuthGuard,
      RolesGuard,
      {
        provide: RequestsRepository,
        useClass: InMemoryRequestsRepository,
      },
    ],
    controllers: [RequestsController],
    exports: [RequestsService],
})
export class RequestsModule {}
