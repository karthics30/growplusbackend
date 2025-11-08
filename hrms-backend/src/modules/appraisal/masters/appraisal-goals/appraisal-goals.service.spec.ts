import { Test, TestingModule } from '@nestjs/testing';
import { AppraisalGoalsService } from './appraisal-goals.service';

describe('AppraisalGoalsService', () => {
  let service: AppraisalGoalsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppraisalGoalsService],
    }).compile();

    service = module.get<AppraisalGoalsService>(AppraisalGoalsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
