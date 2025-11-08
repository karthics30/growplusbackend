import { Test, TestingModule } from '@nestjs/testing';
import { AppraisalCycleController } from './appraisal-cycle.controller';
import { AppraisalCycleService } from './appraisal-cycle.service';

describe('AppraisalCycleController', () => {
  let controller: AppraisalCycleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppraisalCycleController],
      providers: [AppraisalCycleService],
    }).compile();

    controller = module.get<AppraisalCycleController>(AppraisalCycleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
