import { Test, TestingModule } from '@nestjs/testing';
import { SelfAppraisalController } from './self-appraisal.controller';
import { SelfAppraisalService } from './self-appraisal.service';

describe('SelfAppraisalController', () => {
  let controller: SelfAppraisalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SelfAppraisalController],
      providers: [SelfAppraisalService],
    }).compile();

    controller = module.get<SelfAppraisalController>(SelfAppraisalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
