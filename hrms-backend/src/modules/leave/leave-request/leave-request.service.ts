import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LeaveRequest } from './entities/leave-request.entity';
import { UpdateLeaveRequestDto } from './dto/update-leave-request.dto';
import {
  Between,
  In,
  IsNull,
  LessThanOrEqual,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { Master } from '../master/entities/master.entity';
import { differenceInDays } from 'date-fns';
import { InjectRepository } from '@nestjs/typeorm';
import { EmailService } from 'email/email.service';
import { EmployeeService } from 'modules/employee/employee.service';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Injectable()
export class LeaveRequestService {
  constructor(
    @InjectRepository(LeaveRequest)
    private leaveRequestRepository: Repository<LeaveRequest>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(Organization)
    private readonly organization: Repository<Organization>,
    private readonly employeeService: EmployeeService,
    private readonly emailService: EmailService, // Inject EmailService
  ) {}

  async create(leaveRequestDto: CreateLeaveRequestDto): Promise<LeaveRequest> {
    const { masterId, startDate, endDate, employeeId, orgId, ...rest } =
      leaveRequestDto;

    // Fetch the Master entity to ensure it exists and get totalLeaveCount
    const master = await this.leaveRequestRepository.manager.findOne(Master, {
      where: { id: masterId, isActive: true },
      order: { id: 'DESC' },
    });

    if (!master) {
      throw new NotFoundException('Leave type not found');
    }

    // Calculate appliedLeaveCount as the difference in days
    const appliedLeaveCount =
      leaveRequestDto.type === 'Half Day'
        ? 0.5
        : differenceInDays(new Date(endDate), new Date(startDate)) + 1;
    const startDateCheck = startDate
      ? LessThanOrEqual(new Date(endDate))
      : IsNull();
    const endDateCheck = endDate
      ? MoreThanOrEqual(new Date(startDate))
      : IsNull();

    if (startDate && endDate) {
      const overlappingLeave = await this.leaveRequestRepository.findOne({
        where: {
          employeeId,
          isActive: true,
          startDate: startDateCheck,
          endDate: endDateCheck,
        },
      });

      if (overlappingLeave) {
        throw new ConflictException(
          'You have already applied for leave in the given date range.',
        );
      }
    }

    const totalAppliedLeaveCount = await this.leaveRequestRepository
      .createQueryBuilder('leaveRequest')
      .select('SUM(leaveRequest.appliedLeaveCount)', 'sum')
      .where('leaveRequest.employeeId = :employeeId', { employeeId })
      .andWhere('leaveRequest.masterId = :masterId', { masterId })
      .andWhere('leaveRequest.isActive = true')
      .getRawOne();

    let newLeaveRequest;

    // Calculate the totalLeaveCount and balanceCount from the master entity
    const totalLeaveCount = master.leaveCount;

    const newBalanceCount =
      totalLeaveCount -
      (appliedLeaveCount + Number(totalAppliedLeaveCount?.sum)); // Calculate new balance count

    const organization = await this.organization.findOne({
      where: { id: leaveRequestDto.orgId },
    });

    if (!organization) {
      throw new Error(
        `Organization with ID ${leaveRequestDto.orgId} not found`,
      );
    }

    // Create the new leave request
    newLeaveRequest = this.leaveRequestRepository.create({
      ...rest,
      startDate,
      endDate,
      appliedLeaveCount, // Updated total applied leaves
      balanceCount: newBalanceCount, // Updated remaining balance
      masterId, // Set masterId from the DTO
      employeeId, // Ensure employeeId is set when creating
      orgId: organization,
    });

    newLeaveRequest = await this.leaveRequestRepository.save(newLeaveRequest);

    try {
      // Retrieve the employee's email using the EmployeeService
      const employeeDetails = await this.employeeService.getEmailById(
        newLeaveRequest.employeeId,
      );

      const { email, firstName, lastName, managerEmail } = employeeDetails;

      if (startDate && endDate) {
        if (managerEmail) {
          await this.emailService.sendLeaveRequestApproval(
            managerEmail,
            firstName + lastName,
            newLeaveRequest.startDate,
            newLeaveRequest.endDate,
            newLeaveRequest.appliedLeaveCount,
            newLeaveRequest.id,
          );
        }
      }
      if (!startDate && !endDate) {
        if (managerEmail) {
          await this.emailService.sendHalfDayLeaveRequestApproval(
            managerEmail,
            firstName + lastName,
            leaveRequestDto.date,
            newLeaveRequest.id,
            leaveRequestDto.fnan,
          );
        }
      }

      // Additional logic for leave request handling...
    } catch (error) {
      console.error('Error handling leave request:', error);
      throw new BadRequestException('Failed to handle leave request');
    }

    return newLeaveRequest;
  }

  async findAll(): Promise<LeaveRequest[]> {
    return this.leaveRequestRepository.find({
      where: { isActive: true },
    });
  }

  async findOneById(id: number): Promise<LeaveRequest | null> {
    const leaveRequest = await this.leaveRequestRepository.findOne({
      where: { id, isActive: true },
      order: { createdOn: 'DESC' }, // Order by createdAt in descending order
    });

    // Return null if no leave request is found, instead of throwing an exception
    if (!leaveRequest) {
      return null;
    }

    return leaveRequest;
  }

  async update(
    id: number,
    updateLeaveRequestDto: UpdateLeaveRequestDto,
  ): Promise<LeaveRequest> {
    const leaveRequest = await this.findOneById(id);

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    const updatedLeaveRequest = Object.assign(
      leaveRequest,
      updateLeaveRequestDto,
    );
    return this.leaveRequestRepository.save(updatedLeaveRequest);
  }

  async remove(id: number): Promise<void> {
    const leaveRequest = await this.findOneById(id);

    if (!leaveRequest) {
      throw new NotFoundException('Leave request not found');
    }

    leaveRequest.isActive = false; // Soft delete
    await this.leaveRequestRepository.save(leaveRequest);
  }

  async findOneByLeaveType(
    employeeId: number,
    masterId: number,
  ): Promise<LeaveRequest> {
    const leaveRequest = await this.leaveRequestRepository.findOne({
      where: {
        employeeId,
        isActive: true,
        masterId,
      },
      order: { createdOn: 'DESC' }, // Order by createdOn in descending order
    });
    if (!leaveRequest) throw new NotFoundException('Leave request not found');
    return leaveRequest;
  }

  async findByStatus(
    status: string,
    employeeId?: number,
  ): Promise<LeaveRequest[]> {
    // Validate the provided status
    const validStatuses = ['pending', 'approved', 'rejected']; // Update this list based on your application's logic
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('Invalid status provided');
    }

    // Build the query to retrieve leave requests by status and optionally filter by employee ID
    const query = this.leaveRequestRepository
      .createQueryBuilder('leaveRequest')
      .where('leaveRequest.status = :status', { status })
      .andWhere('leaveRequest.isActive = :isActive', { isActive: true });

    // If employeeId is provided, add it to the query
    if (employeeId) {
      query.andWhere('leaveRequest.employeeId = :employeeId', { employeeId });
    }

    // Execute the query and return results
    const leaveRequests = await query.getMany();

    return leaveRequests;
  }

  async approvedStatus(): Promise<LeaveRequest[]> {
    return this.leaveRequestRepository.find({
      where: { isActive: true, status: 'approved' },
      relations: ['employee'], // Join the employee table
      select: {
        id: true,
        status: true,
        startDate: true,
        date: true,
        endDate: true,
        reason: true,
        leaveType: true,
        type: true,
        employee: {
          firstName: true,
          contactNumber: true,
          personalEmail: true,
        },
      },
    });
  }

  async pendingStatus(): Promise<LeaveRequest[]> {
    return this.leaveRequestRepository.find({
      where: { isActive: true, status: 'pending' },
      relations: ['employee'], // Join the employee table
      select: {
        id: true,
        status: true,
        startDate: true,
        endDate: true,
        reason: true,
        leaveType: true,
        type: true,
        date: true,
        appliedLeaveCount: true,
        createdOn: true,
        employee: {
          firstName: true,
          contactNumber: true,
          personalEmail: true,
        },
      },
    });
  }

  async rejectedStatus(): Promise<LeaveRequest[]> {
    return this.leaveRequestRepository.find({
      where: { isActive: true, status: 'rejected' },
      relations: ['employee'], // Join the employee table
      select: {
        id: true,
        status: true,
        startDate: true,
        endDate: true,
        reason: true,
        leaveType: true,
        date: true,

        type: true,
        appliedLeaveCount: true,
        employee: {
          firstName: true,
          contactNumber: true,
          personalEmail: true,
        },
      },
    });
  }

  async updateStatus(id: number, status: string): Promise<LeaveRequest> {
    const leaveRequest = await this.leaveRequestRepository.findOne({
      where: { id },
      relations: ['employee'], // Assuming you have a relation to fetch employee details
    });

    if (!leaveRequest) {
      throw new NotFoundException(`Leave request with ID ${id} not found`);
    }

    leaveRequest.status = status;
    const updatedLeaveRequest =
      await this.leaveRequestRepository.save(leaveRequest);

    const employeeFullName = `${leaveRequest.employee.firstName} ${leaveRequest.employee.lastName}`;
    const email = leaveRequest.employee.personalEmail;
    const startDate = leaveRequest.startDate
      ? leaveRequest.startDate.toISOString().slice(0, 10)
      : '0';
    const endDate = leaveRequest.endDate
      ? leaveRequest.endDate.toISOString().slice(0, 10)
      : '0';

    // Check if the leave request is for a half day
    const isHalfDay = leaveRequest.type === 'Half Day';

    // Send email if the status is 'approved'
    if (status.toLowerCase() === 'approved') {
      if (isHalfDay) {
        await this.emailService.sendHalfDayLeaveApprovalEmail(
          email,
          employeeFullName,
          status,
          leaveRequest.date, // Date of half-day leave
          leaveRequest.fnan,
        );
      } else {
        await this.emailService.sendLeaveApprovalEmail(
          email,
          employeeFullName,
          status,
          startDate,
          endDate,
        );
      }
    }

    // Send email if the status is 'rejected'
    if (status.toLowerCase() === 'rejected') {
      // ✅ Update balanceCount when rejected
      leaveRequest.balanceCount += leaveRequest.appliedLeaveCount;
      await this.leaveRequestRepository.save(leaveRequest);
      if (isHalfDay) {
        await this.emailService.sendHalfDayLeaveRejectionEmail(
          email,
          employeeFullName,
          status,
          leaveRequest.date, // Date of half-day leave
          leaveRequest.fnan,
        );
      } else {
        await this.emailService.sendLeaveRejectionEmail(
          email,
          employeeFullName,
          status,
          startDate,
          endDate,
        );
      }
    }

    return updatedLeaveRequest;
  }

  async getApprovedLeaves(
    employeeId: number,
    startDate: string,
    endDate: string,
  ) {
    return this.leaveRequestRepository.find({
      where: {
        employeeId,
        status: 'approved',
        startDate: Between(new Date(startDate), new Date(endDate)),
      },
      order: { startDate: 'ASC' },
    });
  }

  async getLeavesByDepartmentStatus(
    employeeId: number,
    status: 'pending' | 'approved' | 'rejected',
  ): Promise<LeaveRequest[]> {
    // Step 1: Get the employee along with department
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, isActive: true },
      relations: ['departmentid'],
    });

    if (!employee || !employee.departmentid) {
      throw new Error('Employee or department not found');
    }

    // Step 2: Get all employees in the same department
    const employeesInDepartment = await this.employeeRepository.find({
      where: {
        departmentid: { id: employee.departmentid.id },
        isActive: true,
      },
      relations: ['departmentid'],
    });

    const employeeIds = employeesInDepartment.map((e) => e.id);

    // Step 3: Get leaves by status for these employees
    return this.leaveRequestRepository.find({
      where: {
        // employeeId: In(employeeIds),
        employee: {
          id: In(employeeIds),
        },
        status,
        isActive: true,
      },
      relations: ['employee'],
      select: {
        id: true,
        status: true,
        startDate: true,
        endDate: true,
        reason: true,
        leaveType: true,
        type: true,
        date: true,
        appliedLeaveCount: true,
        createdOn: true,
        employee: {
          firstName: true,
          contactNumber: true,
          personalEmail: true,
        },
      },
    });
  }

  async getLeavesByTeamLeadStatus(
    teamLeadId: number,
    status: 'pending' | 'approved' | 'rejected',
  ): Promise<LeaveRequest[]> {
    // Step 1: Get the team lead's email
    const teamLead = await this.employeeRepository.findOne({
      where: { id: teamLeadId, isActive: true },
    });

    if (!teamLead || !teamLead.personalEmail) {
      throw new Error('Team lead not found or has no email');
    }

    // Step 2: Get employees who report to this team lead
    const reportingEmployees = await this.employeeRepository.find({
      where: {
        reportingTo: teamLead.personalEmail,
        isActive: true,
      },
    });

    const employeeIds = reportingEmployees.map((e) => e.id);

    if (employeeIds.length === 0) {
      return []; // No employees found under this team lead
    }

    // Step 3: Get leave requests for those employees with the given status
    return this.leaveRequestRepository.find({
      where: {
        employeeId: In(employeeIds),
        status,
        isActive: true,
      },
      relations: ['employee'],
      select: {
        id: true,
        status: true,
        startDate: true,
        endDate: true,
        reason: true,
        leaveType: true,
        type: true,
        date: true,
        appliedLeaveCount: true,
        createdOn: true,
        employee: {
          firstName: true,
          contactNumber: true,
          personalEmail: true,
        },
      },
    });
  }

  async getLeavesByOrgStatus(
    orgId: number,
    status: 'pending' | 'approved' | 'rejected',
  ): Promise<LeaveRequest[]> {
    return this.leaveRequestRepository.find({
      where: {
        isActive: true,
        status,
        orgId: { id: orgId },
      },
      relations: ['employee'], // Join the employee table
      select: {
        id: true,
        status: true,
        startDate: true,
        endDate: true,
        reason: true,
        leaveType: true,
        type: true,
        date: true,
        appliedLeaveCount: true,
        createdOn: true,
        employee: {
          firstName: true,
          contactNumber: true,
          personalEmail: true,
        },
      },
    });
  }

  async findById(id: number): Promise<LeaveRequest> {
    return this.leaveRequestRepository.findOne({
      where: { id, isActive: true },
    });
  }
}
