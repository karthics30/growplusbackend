import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { TimesheetService } from './timesheet.service';
import { CreateTimesheetDto } from './dto/create-timesheet.dto';
import { UpdateTimesheetDto } from './dto/update-timesheet.dto';
import { Timesheet } from './entities/timesheet.entity';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';

@Controller('timesheet')
export class TimesheetController {
  constructor(private readonly timesheetService: TimesheetService) {}

  @Post()
  @ApiBody({
    description: 'Array of timesheet entries to be created',
    type: [CreateTimesheetDto], // Define that the body is an array of CreateTimesheetDto objects
  })
  async createTimesheets(
    @Body() data: CreateTimesheetDto[],
  ): Promise<Timesheet[]> {
    return await this.timesheetService.createTimesheets(data);
  }
  @Get(':employeeId/:projectId')
  @ApiResponse({
    status: 200,
    description: 'Timesheets for the given employee and project.',
    type: [Timesheet],
  })
  async getTimeSheetByEmployeeIDAndProjectId(
    @Param('employeeId') employeeId: number,
    @Param('projectId') projectId: number,
    @Query('startData') startData: Date,
    @Query('endDate') endDate: Date,
  ): Promise<Timesheet[]> {
    return await this.timesheetService.getTimeSheetByEmployeeIDAndProjectId(
      employeeId,
      projectId,
      startData,
      endDate,
    );
  }
  @Get()
  async getAllTimeSheets(): Promise<Timesheet[]> {
    return await this.timesheetService.getAllTimeSheets();
  }

  @Post('bulk')
  async createMonthlyTimesheets(
    @Body() timesheetData: CreateTimesheetDto[],
  ): Promise<Timesheet[]> {
    return await this.timesheetService.createMonthlyTimesheets(timesheetData);
  }

  @Get('employee/:employeeId/project/:projectId/month/:month')
  @ApiOperation({
    summary: 'Get timesheets for a specific employee, project, and month',
    description:
      'Fetch all timesheets for a given employee and project within a specified month (YYYY-MM).',
  })
  @ApiResponse({
    status: 200,
    description: 'Timesheets for the given employee, project, and month.',
    type: [Timesheet],
  })
  async getTimesheetsForMonth(
    @Param('employeeId') employeeId: number,
    @Param('projectId') projectId: number,
    @Param('month') month: string,
  ): Promise<Timesheet[]> {
    const timesheets =
      await this.timesheetService.getTimeSheetByEmployeeIDAndProjectIdForMonth(
        employeeId,
        projectId,
        month,
      );

    // If no timesheets are found, return a 404 error
    if (!timesheets || timesheets.length === 0) {
      throw new NotFoundException(
        'No timesheets found for the given parameters.',
      );
    }

    return timesheets;
  }
}
