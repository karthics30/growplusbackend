import { Test, TestingModule } from '@nestjs/testing';
import { AppraisalGoalsController } from './appraisal-goals.controller';
import { AppraisalGoalsService } from './appraisal-goals.service';

describe('AppraisalGoalsController', () => {
  let controller: AppraisalGoalsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppraisalGoalsController],
      providers: [AppraisalGoalsService],
    }).compile();

    controller = module.get<AppraisalGoalsController>(AppraisalGoalsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
