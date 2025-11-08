import { Module } from '@nestjs/common';
import { TimesheetmasterService } from './timesheetmaster.service';
import { TimesheetmasterController } from './timesheetmaster.controller';
import { TimeSheetMaster } from './entities/timesheetmaster.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([TimeSheetMaster, Organization]), // Ensure both the entities are included here
  ],
  controllers: [TimesheetmasterController],
  providers: [TimesheetmasterService],
})
export class TimesheetmasterModule {}
