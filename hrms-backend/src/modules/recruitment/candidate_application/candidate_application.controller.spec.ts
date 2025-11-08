import { Test, TestingModule } from '@nestjs/testing';
import { CandidateApplicationController } from './candidate_application.controller';
import { CandidateApplicationService } from './candidate_application.service';

describe('CandidateApplicationController', () => {
  let controller: CandidateApplicationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CandidateApplicationController],
      providers: [CandidateApplicationService],
    }).compile();

    controller = module.get<CandidateApplicationController>(CandidateApplicationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
