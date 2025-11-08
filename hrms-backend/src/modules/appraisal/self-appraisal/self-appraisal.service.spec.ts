import { Test, TestingModule } from '@nestjs/testing';
import { SelfAppraisalService } from './self-appraisal.service';

describe('SelfAppraisalService', () => {
  let service: SelfAppraisalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SelfAppraisalService],
    }).compile();

    service = module.get<SelfAppraisalService>(SelfAppraisalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
