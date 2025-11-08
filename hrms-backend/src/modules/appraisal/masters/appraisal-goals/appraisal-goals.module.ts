import { Module } from '@nestjs/common';
import { AppraisalGoalsService } from './appraisal-goals.service';
import { AppraisalGoalsController } from './appraisal-goals.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Goal } from './entities/appraisal-goal.entity';
import { AppraisalCycle } from '../appraisal-cycle/entities/appraisal-cycle.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Goal,
      Organization,
      AppraisalCycle,
      Department,
      Designation,
    ]),
  ],
  controllers: [AppraisalGoalsController],
  providers: [AppraisalGoalsService],
})
export class AppraisalGoalsModule {}
