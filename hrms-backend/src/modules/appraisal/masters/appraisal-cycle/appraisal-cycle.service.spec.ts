import { Test, TestingModule } from '@nestjs/testing';
import { AppraisalCycleService } from './appraisal-cycle.service';

describe('AppraisalCycleService', () => {
  let service: AppraisalCycleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppraisalCycleService],
    }).compile();

    service = module.get<AppraisalCycleService>(AppraisalCycleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
