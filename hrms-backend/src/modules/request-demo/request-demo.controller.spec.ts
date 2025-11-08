import { Test, TestingModule } from '@nestjs/testing';
import { RequestDemoController } from './request-demo.controller';
import { RequestDemoService } from './request-demo.service';

describe('RequestDemoController', () => {
  let controller: RequestDemoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RequestDemoController],
      providers: [RequestDemoService],
    }).compile();

    controller = module.get<RequestDemoController>(RequestDemoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
