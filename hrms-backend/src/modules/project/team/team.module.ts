import { Module } from '@nestjs/common';
import { TeamService } from './team.service';
import { TeamController } from './team.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Team } from './entities/team.entity';
import { Project } from '../projects/entities/project.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import { NotificationModule } from 'modules/notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Team, Project, Employee, Designation]),
    NotificationModule,
  ],
  controllers: [TeamController],
  providers: [TeamService],
})
export class TeamModule {}
