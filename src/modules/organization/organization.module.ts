import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';
import { Organization } from './entities/organization.entity'; // Adjust the import based on your structure
import { TimeSheetMaster } from 'modules/timesheet/timesheetmaster/entities/timesheetmaster.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { License } from 'modules/license/entities/license.entity';
import { EmailModule } from 'email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Organization,
      TimeSheetMaster,
      Department,
      License,
    ]), // Register the Organization entity
    EmailModule,
  ],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService], // If you need to use it elsewhere
})
export class OrganizationModule {}
