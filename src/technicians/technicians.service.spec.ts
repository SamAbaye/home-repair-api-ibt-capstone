import { Test, TestingModule } from '@nestjs/testing';
import { TechniciansRepository } from './technicians.repository.js';
import { TechniciansService } from './technicians.service.js';

describe('TechniciansService', () => {
  let service: TechniciansService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechniciansService,
        { provide: TechniciansRepository, useValue: {} },
      ],
    }).compile();

    service = module.get<TechniciansService>(TechniciansService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
