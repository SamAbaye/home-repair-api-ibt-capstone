import { Module } from '@nestjs/common';
import { QuotesModule } from '../quotes/quotes.module.js';
import { RequestsModule } from '../requests/requests.module.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';
import { TasksRepository } from './tasks.repository.js';
import { InMemoryTasksRepository } from './in-memory-tasks.repository.js';

@Module({
  imports: [QuotesModule, RequestsModule],
  controllers: [TasksController],
  providers: [
    TasksService,
    JwtAuthGuard,
    RolesGuard,
    {
      provide: TasksRepository,
      useClass: InMemoryTasksRepository,
    },
  ],
})
export class TasksModule {}
