import { Test, TestingModule } from '@nestjs/testing';
import { QuotesService } from '../quotes/quotes.service.js';
import { RequestsService } from '../requests/requests.service.js';
import { TasksRepository } from './tasks.repository.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: TasksRepository, useValue: {} },
        { provide: QuotesService, useValue: {} },
        { provide: RequestsService, useValue: {} },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
