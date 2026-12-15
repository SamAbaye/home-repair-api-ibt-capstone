import { Test } from '@nestjs/testing';
import { LoggerMiddleware } from './logger.middleware.js';
import { PinoLoggerService } from './pino-logger.service.js';

describe('LoggerMiddleware', () => {
  it('should be defined', async () => {
    const module = await Test.createTestingModule({
      providers: [
        LoggerMiddleware,
        { provide: PinoLoggerService, useValue: { log: () => undefined } },
      ],
    }).compile();

    expect(module.get(LoggerMiddleware)).toBeDefined();
  });
});
