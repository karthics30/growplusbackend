import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { TimesheetmasterService } from './timesheetmaster.service';
import { CreateTimeSheetDto } from './dto/create-timesheetmaster.dto';
import { Public } from 'common/decorators/public.decorator';
import { TimeSheetMaster } from './entities/timesheetmaster.entity';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateTimeSheetDto } from './dto/update-timesheetmaster.dto';

class SoftDeleteTimesheetBody {
  id: number;
}

@ApiTags('Timesheet')
@Controller('timesheetmaster')
export class TimesheetmasterController {
  constructor(private readonly timeSheetService: TimesheetmasterService) {}

  @Post('create')
  async create(
    @Body() createTimeSheetDto: CreateTimeSheetDto,
  ): Promise<TimeSheetMaster> {
    return await this.timeSheetService.create(createTimeSheetDto);
  }
  @ApiOperation({ summary: 'Find all active timesheets' })
  @ApiResponse({
    status: 200,
    description: 'The active timesheets have been successfully retrieved.',
    type: [TimeSheetMaster],
  })
  @Get('all')
  async findAll(): Promise<TimeSheetMaster[]> {
    return await this.timeSheetService.findAll();
  }

  @ApiOperation({ summary: 'Find a timesheet by ID' })
  @ApiResponse({
    status: 200,
    description: 'The timesheet has been successfully retrieved.',
    type: TimeSheetMaster,
  })
  @Get(':id')
  async findOne(@Param('id') id: number): Promise<TimeSheetMaster> {
    return await this.timeSheetService.findOneById(id);
  }

  @Post('delete')
  @ApiOperation({ summary: 'Soft delete a timesheet' }) // Optional: Operation summary for Swagger
  @ApiBody({
    description: 'The ID of the timesheet to soft delete',
    type: Object,
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number' },
      },
      required: ['id'], // Mark `id` as required in Swagger
    },
  })
  async delete(@Body() body: { id: number }): Promise<{ message: string }> {
    const { id } = body;
    await this.timeSheetService.softDelete(id);
    return {
      message: 'Timesheet soft deleted successfully.',
      // data: null, // No data to return
    };
  }

  @ApiOperation({ summary: 'Update an existing timesheet' })
  @ApiResponse({
    status: 200,
    description: 'The timesheet has been successfully updated.',
    type: TimeSheetMaster,
  })
  @Post('update')
  async update(
    @Body() updateTimeSheetDto: UpdateTimeSheetDto,
  ): Promise<TimeSheetMaster> {
    return await this.timeSheetService.update(updateTimeSheetDto);
  }

  @Get('organization/:orgId')
  async getWorkTypesByOrgId(@Param('orgId', ParseIntPipe) orgId: number) {
    return await this.timeSheetService.findAllWorkTypesByOrgId(orgId);
  }
}
