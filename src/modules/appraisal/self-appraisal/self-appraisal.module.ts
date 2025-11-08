import { Module } from '@nestjs/common';
import { SelfAppraisalService } from './self-appraisal.service';
import { SelfAppraisalController } from './self-appraisal.controller';
import { SelfAppraisal } from './entities/self-appraisal.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from 'modules/employee/entities/employee.entity';
import { AppraisalCycle } from '../masters/appraisal-cycle/entities/appraisal-cycle.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Goal } from '../masters/appraisal-goals/entities/appraisal-goal.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SelfAppraisal,
      Employee,
      AppraisalCycle,
      Role,
      Goal,
    ]),
  ], // <-- Register SelfAppraisal entity

  controllers: [SelfAppraisalController],
  providers: [SelfAppraisalService],
})
export class SelfAppraisalModule {}
