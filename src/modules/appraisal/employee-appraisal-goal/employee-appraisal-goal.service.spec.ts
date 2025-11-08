import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeAppraisalGoalService } from './employee-appraisal-goal.service';

describe('EmployeeAppraisalGoalService', () => {
  let service: EmployeeAppraisalGoalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmployeeAppraisalGoalService],
    }).compile();

    service = module.get<EmployeeAppraisalGoalService>(EmployeeAppraisalGoalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
