import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './entities/project.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Employee } from 'modules/employee/entities/employee.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, Organization, Employee])],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [TypeOrmModule.forFeature([Project])], // Export Project repository for other modules to use
})
export class ProjectsModule {}
