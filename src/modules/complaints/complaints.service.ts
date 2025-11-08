import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Complaint } from './entities/complaint.entity';
import { In, Repository } from 'typeorm';
import { UpdateComplaintDto } from './dto/update-complaint.dto';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { NotificationService } from 'modules/notification/notification.service';
import { Routes } from 'modules/notification/entities/notification.entity';
import { EmployeeService } from 'modules/employee/employee.service';

@Injectable()
export class ComplaintsService {
  constructor(
    @InjectRepository(Complaint)
    private complaintRepository: Repository<Complaint>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private readonly notificationService: NotificationService,
    private readonly employeeService: EmployeeService,
  ) {}

  async getComplaintsByCreatorEmail(email: string): Promise<Complaint[]> {
    return await this.complaintRepository.find({
      where: { createdBy: email, isActive: true },
    });
  }

  async create(createComplaintDto: CreateComplaintDto) {
    try {
      // Validate if the employee exists
      const employee = await this.employeeRepository.findOne({
        where: { id: createComplaintDto.empId },
        relations: ['departmentid'],
      });

      if (!employee) {
        throw new BadRequestException(
          `Employee with ID ${createComplaintDto.empId} does not exist.`,
        );
      }

      // Validate if the organization exists
      const organization = await this.organizationRepository.findOne({
        where: { id: createComplaintDto.organizationId },
      });
      if (!organization) {
        throw new BadRequestException(
          `Organization with ID ${createComplaintDto.organizationId} does not exist.`,
        );
      }

      const dataToStore = {
        ...createComplaintDto,
        empId: employee,
        organizationId: organization,
      };

      // Create and save complaint
      const complaintData = this.complaintRepository.create(dataToStore);
      const savedComplaint = await this.complaintRepository.save(complaintData);

      const roles = await this.roleRepository.find({
        where: { name: In(['Manager', 'HR', 'Team Lead']) }, // Fetch Manager and HR roles
      });

      const roleIds = roles.map((role) => role.id);

      const employeeIdToSendNotification = employee?.departmentid?.id;

      const employeeIds = await this.employeeService.getEmployeeIds(roleIds);

      const notificationData = {
        // departmentId: employee?.departmentid?.id,
        title: 'New Complaint Filed',
        content: `A new complaint has been filed by ${employee?.firstName}.`,
        route: Routes.APPRAISAL, // Define route, or update as needed
      };

      // for (const role of roles) {
      //   await this.notificationService.createNotification({
      //     ...notificationData,
      //     roleId: role.id, // Add the roleId to the notification
      //   });
      // }

      employeeIds.forEach((employeeId) => {
        this.notificationService.createNotification({
          ...notificationData,
          employeeId: employeeId, // Add the roleId to the notification
        });
      });

      // Return success response
      return {
        success: true,
        message: 'Complaint created successfully',
        data: savedComplaint,
      };
    } catch (error) {
      // Handle errors and throw meaningful messages
      if (error instanceof BadRequestException) {
        throw error; // Re-throw validation errors
      }
      throw new BadRequestException('Failed to create complaint: ' + error);
    }
  }

  async update(updateComplaintDto: UpdateComplaintDto) {
    const { id, ...updateData } = updateComplaintDto;
    const complaint = await this.complaintRepository.findOne({
      where: { id },
      relations: ['empId'],
    });

    if (!complaint) {
      throw new NotFoundException(`Complaint with ID ${id} not found`);
    }

    Object.assign(complaint, updateData);

    const notificationData = {
      employeeId: complaint?.empId?.id,
      title: `Complaint Status Updated`,
      content: `Your complaint with ID ${complaint?.id} has been updated. The status is now: ${complaint?.status}`,
      route: Routes.COMPLAINTS,
    };

    // Assuming notificationService.createNotification handles the notification logic
    await this.notificationService.createNotification(notificationData);

    return this.complaintRepository.save(complaint);
  }

  async findActiveComplaints(): Promise<Complaint[]> {
    return this.complaintRepository.find({
      where: {
        isActive: true, // Filter to get only active complaints
      },
    });
  }

  async findOne(id: number): Promise<Complaint> {
    const complaint = await this.complaintRepository.findOne({
      where: { id, isActive: true }, // Ensure the complaint is active
    });

    if (!complaint) {
      throw new NotFoundException(
        `Complaint with ID ${id} not found or is inactive`,
      );
    }

    return complaint;
  }

  async deactivateComplaint(id: number): Promise<Complaint> {
    const complaint = await this.complaintRepository.findOneBy({ id });

    if (!complaint) {
      throw new NotFoundException(`Complaint with ID ${id} not found`);
    }

    complaint.isActive = false; // Set isActive to false to "deactivate"
    return this.complaintRepository.save(complaint); // Save the updated entity
  }

  async remove(id: number) {
    const result = await this.complaintRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Complaint with ID ${id} not found`);
    }
    return { message: `Complaint with ID ${id} deleted successfully` };
  }

  async countComplaintsByStatus(orgId: number): Promise<any> {
    const result = await this.complaintRepository
      .createQueryBuilder('complaint')
      .select('complaint.status, COUNT(complaint.id) as count')
      .where('complaint.organizationId = :orgId', { orgId }) // Filter by organizationId

      .groupBy('complaint.status')
      .getRawMany();

    return result.map((item) => ({
      status: item.status,
      count: Number(item.count),
    }));
  }
}
