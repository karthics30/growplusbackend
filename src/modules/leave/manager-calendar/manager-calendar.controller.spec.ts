import { Test, TestingModule } from '@nestjs/testing';
import { ManagerCalendarController } from './manager-calendar.controller';
import { ManagerCalendarService } from './manager-calendar.service';

describe('ManagerCalendarController', () => {
  let controller: ManagerCalendarController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ManagerCalendarController],
      providers: [ManagerCalendarService],
    }).compile();

    controller = module.get<ManagerCalendarController>(ManagerCalendarController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
