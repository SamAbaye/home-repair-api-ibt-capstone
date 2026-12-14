import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { TasksModule } from './tasks/tasks.module.js';
import { TechniciansModule } from './technicians/technicians.module.js';
import { RequestsModule } from './requests/requests.module.js';
import { QuotesModule } from './quotes/quotes.module.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { LoggerMiddleware } from './common/middleware/logger.middleware.js';
import { PinoLoggerService } from './common/middleware/pino-logger.service.js';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js';
import { AiModule } from '@nestjs/ai';
import { google } from '@ai-sdk/google';
import { AiRepairModule } from './ai-repair/ai-repair.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AiModule.forRoot({
      isGlobal: true,
      models: {
        default: google('gemini-3.8-flash'),
      },
      defaults: {
        timeout: '15s',
        retry: false,
        maxOutputTokens: 500,
      },
    }),
    UsersModule,
    AuthModule,
    TasksModule,
    TechniciansModule,
    RequestsModule,
    QuotesModule,
    UploadsModule,
    NotificationsModule,
    AiRepairModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    PinoLoggerService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware, LoggerMiddleware).forRoutes('*');
  }
}
