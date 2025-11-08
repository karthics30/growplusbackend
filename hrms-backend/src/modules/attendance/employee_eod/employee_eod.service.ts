import { Injectable } from '@nestjs/common';
import { CreateEmployeeEodDto } from './dto/create-employee_eod.dto';
import { UpdateEmployeeEodDto } from './dto/update-employee_eod.dto';
import { EmployeeEod } from './entities/employee_eod.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class EmployeeEodService {
  constructor(
    @InjectRepository(EmployeeEod)
    private taskRepository: Repository<EmployeeEod>,
  ) {}

  async create(
    createTaskDto: CreateEmployeeEodDto | CreateEmployeeEodDto[],
  ): Promise<EmployeeEod | EmployeeEod[]> {
    const tasks = Array.isArray(createTaskDto)
      ? this.taskRepository.create(createTaskDto)
      : this.taskRepository.create([createTaskDto]);

    return this.taskRepository.save(tasks);
  }

  async findAllByEmployeeId(employeeId: number): Promise<EmployeeEod[]> {
    return this.taskRepository.find({
      where: { emp_id: employeeId },
      relations: ['attendance'],
    });
  }

  async findAllByEmployeeIdAndAttendanceId(
    employeeId: number,
    attendance_id: number,
  ): Promise<EmployeeEod[]> {
    return this.taskRepository.find({
      where: { emp_id: employeeId, attendance_id: attendance_id },
    });
  }
}
