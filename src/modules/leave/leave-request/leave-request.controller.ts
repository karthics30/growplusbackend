import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  NotFoundException,
  BadRequestException,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { LeaveRequestService } from './leave-request.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { LeaveRequest } from './entities/leave-request.entity';
import { Public } from 'common/decorators/public.decorator';
import { get } from 'http';
import { query } from 'express';

@ApiTags('leave-request')
@Controller('leave-request')
export class LeaveRequestController {
  constructor(private readonly leaveRequestService: LeaveRequestService) {}

  // POST - Create a new leave request

  @Post('apply')
  @ApiBody({ type: CreateLeaveRequestDto })
  async create(
    @Body() createLeaveRequestDto: CreateLeaveRequestDto,
  ): Promise<LeaveRequest> {
    return this.leaveRequestService.create(createLeaveRequestDto);
  }

  // GET - Retrieve all leave requests
  @Get('findAll')
  async findAll(): Promise<LeaveRequest[]> {
    return this.leaveRequestService.findAll();
  }

  // POST - Find a leave request by employeeId
  @Post('findOne')
  @ApiBody({ schema: { properties: { employeeId: { type: 'number' } } } })
  async findOne(@Body('employeeId') employeeId: number): Promise<LeaveRequest> {
    const leaveRequest = await this.leaveRequestService.findOneById(employeeId);
    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }
    return leaveRequest;
  }

  // POST - Find a leave request by employeeId and leaveType
  @Post('findOneByLeaveType')
  @ApiBody({
    schema: {
      properties: {
        employeeId: { type: 'number' },
        masterId: { type: 'number' }, // Keep this as masterId
      },
    },
  })
  async findOneByLeaveType(
    @Body('employeeId') employeeId: number,
    @Body('masterId') masterId: number, // Update here to match the API body
  ): Promise<LeaveRequest> {
    return this.leaveRequestService.findOneByLeaveType(employeeId, masterId);
  }

  // POST - Update a leave request
  @Post('update')
  @ApiBody({
    schema: {
      properties: { id: { type: 'number' }, data: { type: 'object' } },
    },
  })
  async update(
    @Body('id') id: number,
    @Body('data') updateLeaveRequestDto: UpdateLeaveRequestDto,
  ): Promise<LeaveRequest> {
    const updatedLeaveRequest = await this.leaveRequestService.update(
      id,
      updateLeaveRequestDto,
    );
    return updatedLeaveRequest;
  }

  // POST - Soft delete a leave request by ID
  @Post('delete')
  @ApiBody({ schema: { properties: { id: { type: 'number' } } } })
  async remove(@Body('id') id: number): Promise<void> {
    await this.leaveRequestService.remove(id);
  }

  @Get('leave-requests/status')
  async getLeaveRequestsByStatus(
    @Query('status') status: string,
    @Query('employeeId') employeeId?: number, // Make employeeId optional
  ) {
    return this.leaveRequestService.findByStatus(status, employeeId);
  }

  @Get('status/approved')
  async approvedStatus(): Promise<LeaveRequest[]> {
    return this.leaveRequestService.approvedStatus();
  }

  @Get('status/pending')
  async pendingStatus(): Promise<LeaveRequest[]> {
    return this.leaveRequestService.pendingStatus();
  }

  @Get('status/rejected')
  async rejectedStatus(): Promise<LeaveRequest[]> {
    return this.leaveRequestService.rejectedStatus();
  }

  @Post('update-status')
  @ApiBody({
    description: 'Update the status of a leave request',
    type: UpdateLeaveRequestDto,
  })
  async updateStatus(@Body() updateStatusDto: UpdateLeaveRequestDto) {
    const { id, status } = updateStatusDto;
    return this.leaveRequestService.updateStatus(id, status);
  }

  @Post('email/update') // This endpoint handles 'Approve' or 'Reject' actions
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'The ID of the leave request' },
        status: {
          type: 'string',
          description: 'The status to update (e.g., "approved" or "rejected")',
        },
      },
      required: ['id', 'status'],
    },
  })
  async handleLeaveRequestAction(
    @Query('id') id: number,
    @Query('status') status: string,
  ): Promise<LeaveRequest> {
    return this.leaveRequestService.updateStatus(id, status);
  }

  @Get('dashboard/approved/:employeeId/:startDate/:endDate')
  async getApprovedLeaves(
    @Param('employeeId', ParseIntPipe) employeeId: number, // Ensure employeeId is a number
    @Param('startDate') startDate: string,
    @Param('endDate') endDate: string,
  ) {
    if (isNaN(Date.parse(startDate)) || isNaN(Date.parse(endDate))) {
      throw new Error('Invalid date format');
    }

    return this.leaveRequestService.getApprovedLeaves(
      employeeId,
      startDate,
      endDate,
    );
  }

  @Get('status/:status/by-department/:employeeId')
  async getPendingByDepartment(
    @Param('employeeId') employeeId: number,
    @Param('status') status: 'pending' | 'approved' | 'rejected',
  ) {
    return this.leaveRequestService.getLeavesByDepartmentStatus(
      employeeId,
      status,
    );
  }
  @Get('status/:status/by-teamlead/:teamLeadId')
  async getPendingLeavesByTeamLead(
    @Param('teamLeadId') teamLeadId: number,
    @Param('status') status: 'pending' | 'approved' | 'rejected',
  ) {
    return this.leaveRequestService.getLeavesByTeamLeadStatus(
      teamLeadId,
      status,
    );
  }
  @Get('status/:status/by-org/:orgId')
  async pendingStatusByOrg(
    @Param('orgId') orgId: number,
    @Param('status') status: 'pending' | 'approved' | 'rejected',
  ): Promise<LeaveRequest[]> {
    return this.leaveRequestService.getLeavesByOrgStatus(orgId, status);
  }

  @Get('by-id/:id')
  async findOneById(@Param('id') id: number): Promise<LeaveRequest> {
    return this.leaveRequestService.findById(id);
  }
}
