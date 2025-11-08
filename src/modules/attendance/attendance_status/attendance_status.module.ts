import { Module } from '@nestjs/common';
import { AttendanceStatusService } from './attendance_status.service';
import { AttendanceStatusController } from './attendance_status.controller';
import { Attendance } from '../attendance/entities/attendance.entity';
import { AttendanceStatus } from './entities/attendance_status.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([AttendanceStatus, Attendance])],

  controllers: [AttendanceStatusController],
  providers: [AttendanceStatusService],
})
export class AttendanceStatusModule {}
