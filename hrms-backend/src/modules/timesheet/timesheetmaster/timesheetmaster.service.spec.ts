import { Test, TestingModule } from '@nestjs/testing';
import { TimesheetmasterService } from './timesheetmaster.service';

describe('TimesheetmasterService', () => {
  let service: TimesheetmasterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TimesheetmasterService],
    }).compile();

    service = module.get<TimesheetmasterService>(TimesheetmasterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
