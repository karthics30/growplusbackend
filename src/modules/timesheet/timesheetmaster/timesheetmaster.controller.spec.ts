import { Test, TestingModule } from '@nestjs/testing';
import { TimesheetmasterController } from './timesheetmaster.controller';
import { TimesheetmasterService } from './timesheetmaster.service';

describe('TimesheetmasterController', () => {
  let controller: TimesheetmasterController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TimesheetmasterController],
      providers: [TimesheetmasterService],
    }).compile();

    controller = module.get<TimesheetmasterController>(TimesheetmasterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
