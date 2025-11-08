import { Module } from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { ComplaintsController } from './complaints.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Complaint } from './entities/complaint.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { NotificationModule } from 'modules/notification/notification.module';
import { EmployeeModule } from 'modules/employee/employee.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Complaint, Employee, Organization, Role]),
    NotificationModule,
    EmployeeModule,
  ], // Ensure Complaint is included here

  controllers: [ComplaintsController],
  providers: [ComplaintsService],
  exports: [ComplaintsService], // Export the ComplaintsService
})
export class ComplaintsModule {}
