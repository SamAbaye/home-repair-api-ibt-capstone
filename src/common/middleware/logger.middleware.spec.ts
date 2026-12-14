import { Logger } from '@nestjs/common';
import { LoggerMiddleware } from './logger.middleware.js';

describe('LoggerMiddleware', () => {
  it('should be defined', () => {
    const logger = new Logger(LoggerMiddleware.name);
    // expect(new LoggerMiddleware(logger)).toBeDefined();
  });
});
