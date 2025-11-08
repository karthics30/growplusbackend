import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity';
import { EmployeeService } from './employee.service';
import { EmployeeController } from './employee.controller';
import { AuthModule } from 'modules/auth/auth.module';
import { EmailModule } from 'email/email.module';
import { Project } from 'modules/project/projects/entities/project.entity';
import { ProjectsModule } from 'modules/project/projects/projects.module';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Employee,
      Project,
      Role,
      Department,
      Designation,
    ]), // Register the Employee entity with TypeORM
    AuthModule,
    EmailModule,
    ProjectsModule,
  ],
  controllers: [EmployeeController],
  providers: [EmployeeService],
  exports: [EmployeeService], // Optional: Export the service if used in other modules
})
export class EmployeeModule {}
