import { Body, Controller, Get, Param, Post, Delete } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiOperation, ApiBody } from '@nestjs/swagger';
import { MasterService } from './master.service';
import { Master } from './entities/master.entity';
import { CreateMasterDTO } from './dto/create-master.dto';
import { UpdateMasterDTO } from './dto/update-master.dto';
import { Public } from 'common/decorators/public.decorator';

@ApiTags('master')
@Controller('master')
export class MasterController {
  constructor(private readonly masterService: MasterService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new leave type' })
  @ApiBody({ type: CreateMasterDTO })
  @ApiResponse({
    status: 201,
    description: 'Leave type created successfully.',
    type: Master,
  })
  async createMaster(@Body() masterDto: CreateMasterDTO): Promise<Master> {
    return this.masterService.createMaster(masterDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all leave types' })
  @ApiResponse({
    status: 200,
    description: 'List of leave types.',
    type: [Master],
  })
  async findAll(): Promise<Master[]> {
    return this.masterService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a leave type by ID' })
  @ApiResponse({ status: 200, description: 'Leave type found.', type: Master })
  @ApiResponse({ status: 404, description: 'Leave type not found.' })
  async findOne(@Param('id') id: number): Promise<Master> {
    return this.masterService.findOne(id);
  }

  @Get('organization/:orgId')
  async findByOrg(@Param('orgId') orgId: number): Promise<Master[]> {
    return this.masterService.findByOrg(orgId);
  }

  @Post('update')
  @ApiOperation({ summary: 'Update a leave type' })
  @ApiBody({ type: UpdateMasterDTO })
  @ApiResponse({
    status: 200,
    description: 'Leave type updated successfully.',
    type: Master,
  })
  @ApiResponse({ status: 404, description: 'Leave type not found.' })
  async updateMaster(
    @Body() updateMasterDto: UpdateMasterDTO,
  ): Promise<Master> {
    return this.masterService.updateMaster(updateMasterDto);
  }

  @Post('delete')
  @ApiOperation({ summary: 'Soft delete a leave type' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'ID of the leave type to soft delete',
        },
      },
      required: ['id'], // Indicates that the id field is required
    },
  })
  @ApiResponse({
    status: 204,
    description: 'Leave type soft deleted successfully.',
  })
  @ApiResponse({ status: 404, description: 'Leave type not found.' })
  async softRemove(@Body() body: { id: number }): Promise<void> {
    return this.masterService.softRemove(body.id);
  }

  @Get('leave/type')
  @ApiOperation({ summary: 'Get all leave types' })
  @ApiResponse({
    status: 200,
    description: 'List of leave types.',
    type: [Master],
  })
  async leaveType(): Promise<Master[]> {
    return this.masterService.leaveType();
  }

  @Post('count')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'ID of the leave type' },
      },
      required: ['id'],
    },
  })
  async getLeaveCount(@Body('id') id: number): Promise<Master[]> {
    return this.masterService.leaveCount(id);
  }
}
