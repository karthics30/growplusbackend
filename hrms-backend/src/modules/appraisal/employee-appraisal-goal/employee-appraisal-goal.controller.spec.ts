import { Test, TestingModule } from '@nestjs/testing';
import { EmployeeAppraisalGoalController } from './employee-appraisal-goal.controller';
import { EmployeeAppraisalGoalService } from './employee-appraisal-goal.service';

describe('EmployeeAppraisalGoalController', () => {
  let controller: EmployeeAppraisalGoalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeeAppraisalGoalController],
      providers: [EmployeeAppraisalGoalService],
    }).compile();

    controller = module.get<EmployeeAppraisalGoalController>(EmployeeAppraisalGoalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
