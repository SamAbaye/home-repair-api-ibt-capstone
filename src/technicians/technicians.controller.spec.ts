import { Test, TestingModule } from '@nestjs/testing';
import { TechniciansController } from './technicians.controller.js';
import { TechniciansService } from './technicians.service.js';

describe('TechniciansController', () => {
  let controller: TechniciansController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TechniciansController],
      providers: [{ provide: TechniciansService, useValue: {} }],
    }).compile();

    controller = module.get<TechniciansController>(TechniciansController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
