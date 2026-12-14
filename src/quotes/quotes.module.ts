import { Module } from '@nestjs/common';
import { QuotesController } from './quotes.controller.js';
import { QuotesService } from './quotes.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { QuotesRepository } from './quotes.repository.js';
import { InMemoryQuotesRepository } from './in-memory-quotes.repository.js';
import { RequestsModule } from '../requests/requests.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [RequestsModule, NotificationsModule],
  controllers: [QuotesController],
  providers: [
    QuotesService,
    JwtAuthGuard, 
    RolesGuard,
    {
        provide: QuotesRepository,
        useClass: InMemoryQuotesRepository,
    },
  ],
  exports: [QuotesService],
})
export class QuotesModule {}
