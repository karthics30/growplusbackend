import { Module } from '@nestjs/common';
import { AppraisalCycleService } from './appraisal-cycle.service';
import { AppraisalCycleController } from './appraisal-cycle.controller';
import { AppraisalCycle } from './entities/appraisal-cycle.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { EmployeeAppraisalCycle } from './entities/employee-appraisal-cycle.entity';
import { Notification } from 'modules/notification/entities/notification.entity';
import { NotificationModule } from 'modules/notification/notification.module';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { EmployeeModule } from 'modules/employee/employee.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AppraisalCycle,
      Department,
      Organization,
      Employee,
      EmployeeAppraisalCycle,
      Role,
    ]),
    NotificationModule,
    EmployeeModule,
  ],
  controllers: [AppraisalCycleController],
  providers: [AppraisalCycleService],
})
export class AppraisalCycleModule {}
