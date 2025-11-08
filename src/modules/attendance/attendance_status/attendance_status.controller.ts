import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { AttendanceStatusService } from './attendance_status.service';
import { CreateAttendanceStatusDto } from './dto/create-attendance_status.dto';
import { UpdateAttendanceStatusDto } from './dto/update-attendance_status.dto';
import { ApiTags } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';

@ApiTags('Attendance-status')
@Controller('attendance-status')
export class AttendanceStatusController {
  constructor(
    private readonly attendanceStatusService: AttendanceStatusService,
  ) {}

  @Post()
  create(@Body() createAttendanceStatusDto: CreateAttendanceStatusDto) {
    return this.attendanceStatusService.updateAttendanceStatus(
      createAttendanceStatusDto,
    );
  }
}
