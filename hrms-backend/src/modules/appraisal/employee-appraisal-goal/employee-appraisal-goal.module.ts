import { Module } from '@nestjs/common';
import { EmployeeAppraisalGoalService } from './employee-appraisal-goal.service';
import { EmployeeAppraisalGoalController } from './employee-appraisal-goal.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeAppraisalGoal } from './entities/employee-appraisal-goal.entity';
import { Kra } from '../masters/kra/entities/kra.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { AppraisalCycle } from '../masters/appraisal-cycle/entities/appraisal-cycle.entity';
import { Goal } from '../masters/appraisal-goals/entities/appraisal-goal.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EmployeeAppraisalGoal,
      Kra,
      Employee,
      AppraisalCycle,
      Goal,
    ]),
  ],
  controllers: [EmployeeAppraisalGoalController],
  providers: [EmployeeAppraisalGoalService],
})
export class EmployeeAppraisalGoalModule {}
