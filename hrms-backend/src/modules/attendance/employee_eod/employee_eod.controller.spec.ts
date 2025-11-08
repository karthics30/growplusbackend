import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeEodController } from './employee_eod.controller';
import { EmployeeEodService } from './employee_eod.service';

describe('EmployeeEodController', () => {
  let controller: EmployeeEodController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeeEodController],
      providers: [EmployeeEodService],
    }).compile();

    controller = module.get<EmployeeEodController>(EmployeeEodController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
