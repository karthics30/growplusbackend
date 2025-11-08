import { Test, TestingModule } from '@nestjs/testing';
import { RequestDemoService } from './request-demo.service';

describe('RequestDemoService', () => {
  let service: RequestDemoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RequestDemoService],
    }).compile();

    service = module.get<RequestDemoService>(RequestDemoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
