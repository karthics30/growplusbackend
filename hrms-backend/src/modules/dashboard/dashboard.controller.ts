import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { ApiTags } from '@nestjs/swagger';
import { Complaint } from 'modules/complaints/entities/complaint.entity';
import { Public } from 'common/decorators/public.decorator';
@ApiTags('dashboard') // Tag for the dashboard controller
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('active-employees/count/:orgId')
  async getActiveEmployeeCount(@Param('orgId') orgId: number): Promise<number> {
    return this.dashboardService.getActiveEmployeeCount(orgId);
  }
  @Get('open-complaints/count/:orgId')
  async getOpenComplaintsCount(@Param('orgId') orgId: number): Promise<any> {
    return this.dashboardService.getOpenComplaintsCount(orgId);
  }
  @Get('open-requirements/count/:orgId')
  async findOpenRequirementsCount(@Param('orgId') orgId: number): Promise<any> {
    return this.dashboardService.findOpenRequirementsCount(orgId);
  }
  @Get('open-applicant/count/:orgId')
  async findAppliedCandidateCount(@Param('orgId') orgId: number): Promise<any> {
    return this.dashboardService.findAppliedCandidateCount(orgId);
  }
  @Get('open-selectedapplicant/count/:orgId')
  async findSelectedCandidateCount(
    @Param('orgId') orgId: number,
  ): Promise<any> {
    return this.dashboardService.findSelectedCandidateCount(orgId);
  }
}
