import { Test, TestingModule } from '@nestjs/testing';
import { CandidateApplicationService } from './candidate_application.service';

describe('CandidateApplicationService', () => {
  let service: CandidateApplicationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CandidateApplicationService],
    }).compile();

    service = module.get<CandidateApplicationService>(CandidateApplicationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
