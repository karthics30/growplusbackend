import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // Import TypeOrmModule
import { CandidateApplicationsService } from './candidate_application.service';
import { CandidateApplicationsController } from './candidate_application.controller';
import { CandidateApplication } from './entities/candidate_application.entity'; // Import your entity
import { EmailModule } from 'email/email.module';
import { MailService } from 'common/modules/services/mail.service';
import { Requirement } from '../requirement/entities/requirement.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CandidateApplication, Requirement, Organization]),
    EmailModule,
  ], // Register the entity
  controllers: [CandidateApplicationsController],
  providers: [CandidateApplicationsService, MailService],
  exports: [CandidateApplicationsService],
})
export class CandidateApplicationModule {}
