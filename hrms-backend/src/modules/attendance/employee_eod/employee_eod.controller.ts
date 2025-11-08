import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { EmployeeEodService } from './employee_eod.service';
import { CreateEmployeeEodDto } from './dto/create-employee_eod.dto';
import { UpdateEmployeeEodDto } from './dto/update-employee_eod.dto';
import { EmployeeEod } from './entities/employee_eod.entity';
import { Public } from 'common/decorators/public.decorator';
import { ApiBody, ApiTags } from '@nestjs/swagger';

@ApiTags('Employee End of Day') // This adds the grouping for your endpoints in Swagger UI
@Controller('employee-eod')
export class EmployeeEodController {
  constructor(private readonly employeeEodService: EmployeeEodService) {}

  @Post()
  @ApiBody({
    type: CreateEmployeeEodDto, // Define the DTO type to ensure the body is correctly parsed and shown
    description: 'Create a new employee End of Day task',
  })
  async create(
    @Body() createTaskDto: CreateEmployeeEodDto | CreateEmployeeEodDto[],
  ): Promise<EmployeeEod | EmployeeEod[]> {
    return this.employeeEodService.create(createTaskDto);
  }

  @Get('/employee/:employeeId')
  async findAllByEmployeeId(
    @Param('employeeId') employeeId: number,
  ): Promise<EmployeeEod[]> {
    return this.employeeEodService.findAllByEmployeeId(employeeId);
  }

  @Get('/employee/:employeeId/:attendanceId')
  async findAllByEmployeeIdAndAttendanceId(
    @Param('employeeId') employeeId: number,
    @Param('attendanceId') attendanceId: number,
  ): Promise<EmployeeEod[]> {
    return this.employeeEodService.findAllByEmployeeIdAndAttendanceId(
      employeeId,
      attendanceId,
    );
  }
}
