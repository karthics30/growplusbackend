import { Test, TestingModule } from '@nestjs/testing';
import { LeaveHistoryController } from './leave-history.controller';
import { LeaveHistoryService } from './leave-history.service';

describe('LeaveHistoryController', () => {
  let controller: LeaveHistoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LeaveHistoryController],
      providers: [LeaveHistoryService],
    }).compile();

    controller = module.get<LeaveHistoryController>(LeaveHistoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
