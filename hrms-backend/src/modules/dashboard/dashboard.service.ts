import { Injectable } from '@nestjs/common';
import { CreateDashboardDto } from './dto/create-dashboard.dto';
import { UpdateDashboardDto } from './dto/update-dashboard.dto';
import { EmployeeService } from '../employee/employee.service';
import { ComplaintsService } from 'modules/complaints/complaints.service';
import { Complaint } from 'modules/complaints/entities/complaint.entity';
import { RequirementService } from 'modules/recruitment/requirement/requirement.service';
import { CandidateApplicationsService } from 'modules/recruitment/candidate_application/candidate_application.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly employeeService: EmployeeService,
    private readonly complaintsService: ComplaintsService,
    private readonly requirementService: RequirementService,
    private readonly applicantService: CandidateApplicationsService,
  ) {}

  async getActiveEmployeeCount(orgId: number): Promise<number> {
    const activeEmployee =
      await this.employeeService.countActiveEmployees(orgId);
    return activeEmployee;
  }

  async getOpenComplaintsCount(orgId: number): Promise<any> {
    const OpenComplaints =
      await this.complaintsService.countComplaintsByStatus(orgId);
    return OpenComplaints;
  }

  async findOpenRequirementsCount(orgId: number): Promise<any> {
    const OpenRequirements =
      await this.requirementService.findOpenRequirementsCount(orgId);
    return OpenRequirements;
  }

  async findAppliedCandidateCount(orgId): Promise<any> {
    const OpenApplicants =
      await this.applicantService.findAppliedCandidateCount(orgId);
    return OpenApplicants;
  }

  async findSelectedCandidateCount(orgId): Promise<any> {
    const SelectedApplicants =
      await this.applicantService.findSelectedCandidateCount(orgId);
    return SelectedApplicants;
  }
}
