import { Module } from '@nestjs/common';
import { RequirementService } from './requirement.service';
import { RequirementController } from './requirement.controller';
import { Department } from './entities/department.entity'; // Assuming the DepartmentRepository is part of this module
import { Designation } from './entities/designation.entity'; // Same for DesignationRepository
import { Requirement } from './entities/requirement.entity'; // If it's defined locally
import { TypeOrmModule } from '@nestjs/typeorm';
import { CandidateApplication } from '../candidate_application/entities/candidate_application.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Department,
      Designation,
      Requirement,
      CandidateApplication,
      Organization,
    ]),
  ],
  controllers: [RequirementController],
  providers: [RequirementService], // Register the RequirementRepository
  exports: [TypeOrmModule, RequirementService],
})
export class RequirementModule {}
