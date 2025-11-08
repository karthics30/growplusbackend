import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { EmailService } from 'email/email.service';
import { EmployeeModule } from 'modules/employee/employee.module';
import { MailService } from 'common/modules/services/mail.service';
import { ComplaintsModule } from 'modules/complaints/complaints.module';
import { RequirementModule } from 'modules/recruitment/requirement/requirement.module';
import { CandidateApplicationModule } from 'modules/recruitment/candidate_application/candidate_application.module';

@Module({
  imports: [
    EmployeeModule,
    ComplaintsModule,
    RequirementModule,
    CandidateApplicationModule,
  ], // Import EmployeeModule

  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
