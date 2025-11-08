import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceStatusController } from './attendance_status.controller';
import { AttendanceStatusService } from './attendance_status.service';

describe('AttendanceStatusController', () => {
  let controller: AttendanceStatusController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AttendanceStatusController],
      providers: [AttendanceStatusService],
    }).compile();

    controller = module.get<AttendanceStatusController>(AttendanceStatusController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
