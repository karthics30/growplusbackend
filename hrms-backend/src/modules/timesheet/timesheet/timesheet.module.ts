import { Module } from '@nestjs/common';
import { TimesheetService } from './timesheet.service';
import { TimesheetController } from './timesheet.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Timesheet } from './entities/timesheet.entity';
import { TimeSheetMaster } from '../timesheetmaster/entities/timesheetmaster.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Timesheet, TimeSheetMaster])],

  controllers: [TimesheetController],
  providers: [TimesheetService],
})
export class TimesheetModule {}
