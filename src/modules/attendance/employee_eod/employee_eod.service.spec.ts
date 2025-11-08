import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeEodService } from './employee_eod.service';

describe('EmployeeEodService', () => {
  let service: EmployeeEodService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmployeeEodService],
    }).compile();

    service = module.get<EmployeeEodService>(EmployeeEodService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
