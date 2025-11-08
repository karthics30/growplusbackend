import { Module } from '@nestjs/common';
import { EmployeeEodService } from './employee_eod.service';
import { EmployeeEodController } from './employee_eod.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeEod } from './entities/employee_eod.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EmployeeEod])],
  controllers: [EmployeeEodController],
  providers: [EmployeeEodService],
})
export class EmployeeEodModule {}
