import { Test, TestingModule } from '@nestjs/testing';
import { ManagerCalendarService } from './manager-calendar.service';

describe('ManagerCalendarService', () => {
  let service: ManagerCalendarService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ManagerCalendarService],
    }).compile();

    service = module.get<ManagerCalendarService>(ManagerCalendarService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
