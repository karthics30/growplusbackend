import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { Public } from 'common/decorators/public.decorator';
import { ApiTags } from '@nestjs/swagger';
import { Attendance } from './entities/attendance.entity';

@ApiTags('Attendance')
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  async createOrUpdateAttendance(
    @Body() payload: CreateAttendanceDto | UpdateAttendanceDto,
  ) {
    return await this.attendanceService.createOrUpdateAttendance(payload);
  }

  @Get()
  findAll() {
    return this.attendanceService.findAll();
  }

  @Get('/by-org/:organizationId')
  findAllByOrg(@Param('organizationId') organizationId: any) {
    return this.attendanceService.findAllByOrg(organizationId);
  }

  @Get('/:employeeId')
  async findOneById(
    @Param('employeeId') employeeId: number,
  ): Promise<Attendance[]> {
    return this.attendanceService.findOneById(employeeId);
  }

  @Get('percentage/:employeeId')
  async getAttendancePercentage(@Param('employeeId') employeeId: number) {
    if (!employeeId) {
      return { message: 'employeeId and totalWorkingDays are required' };
    }

    const attendancePercentage =
      await this.attendanceService.getEmployeeAttendancePercentage(employeeId);
    return { success: true, data: attendancePercentage };
  }

  @Get('bydate/:employeeId/:date')
  async getAttendanceByDate(
    @Param('employeeId') employeeId: number,
    @Param('date') date: string,
  ): Promise<Attendance[]> {
    return this.attendanceService.findByDate(employeeId, date);
  }

  @Post('bulk-update')
  async updateAttendanceBulk(
    @Body() payload: Record<string, string>,
  ): Promise<void> {
    return this.attendanceService.updateAttendanceBulk(payload);
  }

  @Get(':emp_id/:start/:end')
  async getAttendance(
    @Param('emp_id') emp_id: string,
    @Param('start') start: string,
    @Param('end') end: string,
  ) {
    return this.attendanceService.getAttendance(emp_id, start, end);
  }
}
