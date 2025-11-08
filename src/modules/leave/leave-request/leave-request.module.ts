import { Module } from '@nestjs/common';
import { LeaveRequestService } from './leave-request.service';
import { LeaveRequestController } from './leave-request.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveRequest } from './entities/leave-request.entity';
import { MailService } from 'common/modules/services/mail.service';
import { EmailModule } from 'email/email.module';
import { EmployeeModule } from 'modules/employee/employee.module';
import { Master } from '../master/entities/master.entity';
import { MasterModule } from '../master/master.module';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([LeaveRequest, Employee, Organization]),
    EmailModule,
    EmployeeModule,
    MasterModule, // Add MasterModule here
  ], // Register the LeaveRequest entity

  controllers: [LeaveRequestController],
  providers: [LeaveRequestService, MailService],
})
export class LeaveRequestModule {}
