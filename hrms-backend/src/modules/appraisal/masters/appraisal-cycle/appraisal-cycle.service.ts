import { CreateNotificationDto } from './../../../notification/dto/create-notification.dto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAppraisalCycleDto } from './dto/create-appraisal-cycle.dto';
import { UpdateAppraisalCycleDto } from './dto/update-appraisal-cycle.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { AppraisalCycle } from './entities/appraisal-cycle.entity';
import {
  Brackets,
  getRepository,
  In,
  MoreThan,
  Not,
  Repository,
} from 'typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { EmployeeAppraisalCycle } from './entities/employee-appraisal-cycle.entity';
import { CreateEmployeesToAppraisalDto } from './dto/create-employee-to-appraisal.dto';
import { format } from 'date-fns';
import { UpdateAppraisalCycleStatusDto } from './dto/update-employee-to-appraisal.dto';
import {
  Notification,
  Routes,
} from 'modules/notification/entities/notification.entity';
import { NotificationService } from 'modules/notification/notification.service';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { EmployeeService } from 'modules/employee/employee.service';

@Injectable()
export class AppraisalCycleService {
  constructor(
    @InjectRepository(AppraisalCycle)
    private readonly appraisalCycleRepository: Repository<AppraisalCycle>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(EmployeeAppraisalCycle)
    private readonly employeeAppraisalCycleRepository: Repository<EmployeeAppraisalCycle>,
    private readonly notificationService: NotificationService,
    private readonly employeeService: EmployeeService,
  ) {}

  async create(
    createAppraisalCycleDto: CreateAppraisalCycleDto,
  ): Promise<AppraisalCycle> {
    const { organizationId, department, addAllEmployee, managerRate, ...rest } =
      createAppraisalCycleDto;

    // Validate the organization
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${organizationId} not found`,
      );
    }

    // Validate the department
    const departmentEntity = await this.departmentRepository.findOne({
      where: { id: department },
    });

    if (!departmentEntity) {
      throw new NotFoundException(`Department with ID ${department} not found`);
    }

    // Create the appraisal cycle
    const appraisalCycle = this.appraisalCycleRepository.create({
      ...rest,
      organizationId: organization,
      department: departmentEntity,
      addAllEmployee: addAllEmployee,
      managerRate: managerRate,
    });

    const roles = await this.roleRepository.find({
      where: {
        name: In(['Manager', 'Team Lead', 'HR']), // Fetch both Manager and Team Lead roles
      },
    });

    if (!roles || roles.length === 0) {
      throw new NotFoundException('Manager or Team Lead roles not found');
    }

    // Extract roleIds
    const roleIds = roles.map((role) => role.id);

    const employeeIds = await this.employeeService.getEmployeeIds(
      [departmentEntity.id],
      roleIds,
    );

    const notificationData = {
      title: 'New Appraisal Cycle Created',
      content: `A new appraisal cycle has been created for your department. Please check your appraisal details.`,
      route: Routes.APPRAISAL, // Define route, or update as needed
    };

    employeeIds.forEach((employeeId) => {
      this.notificationService.createNotification({
        ...notificationData,
        employeeId: employeeId, // Add the roleId to the notification
      });
    });

    const savedAppraisalCycle =
      await this.appraisalCycleRepository.save(appraisalCycle);

    // Check if addAllEmployee is true
    if (addAllEmployee) {
      // Fetch employees in the same department

      const employeesInSameDepartment = await this.employeeRepository.find({
        where: { departmentid: departmentEntity, isActive: true },
        relations: ['employeeAppraisalCycles'], // Load related `employeeAppraisalCycles`
      });

      // Step 2: Fetch employees already in any appraisal cycle of this department
      const alreadyInAppraisal =
        await this.employeeAppraisalCycleRepository.find({
          where: {
            department: departmentEntity,
            isActive: true,
          },
          relations: ['employee', 'appraisalCycle'],
        });

      const alreadyAppraisedEmployeeIds = alreadyInAppraisal.map(
        (record) => record.employee.id,
      );

      // Step 3: Filter employees not already in appraisal
      const employeesToAdd = employeesInSameDepartment.filter(
        (emp) => !alreadyAppraisedEmployeeIds.includes(emp.id),
      );

      const employeeAppraisalCycles = await Promise.all(
        employeesToAdd.map(async (employee) => {
          const manager = await this.employeeRepository.findOne({
            where: { personalEmail: employee.reportingTo, isActive: true },
          });

          if (!manager) {
            console.warn(
              `Reporting manager with email ${employee.reportingTo} does not exist.`,
            );
            return null; // Skip this employee if no manager is found
          }
          const appraisalCycleEntity =
            await this.employeeAppraisalCycleRepository.create({
              appraisalCycle: savedAppraisalCycle,
              employee: employee,
              managerCanRate: managerRate,
              department: departmentEntity,
              reviewer: { id: manager.id },
            });

          // Create the notification for each employee
          const notificationData = {
            employeeId: employee.id,
            // departmentId: departmentEntity.id,
            title: 'New Appraisal Cycle Created',
            content: `A new appraisal cycle has been created for you. Please check your appraisal details.`,
            route: Routes.APPRAISAL, // Define route, or update as needed
          };

          await this.notificationService.createNotification({
            ...notificationData,
            employeeId: employee.id,
          });

          return appraisalCycleEntity;
        }),
      );

      // Filter out null values (employees without managers)
      const validAppraisalCycles = employeeAppraisalCycles.filter(
        (cycle) => cycle !== null,
      );

      // Save the valid appraisal cycles
      await this.employeeAppraisalCycleRepository.save(validAppraisalCycles);
    }

    return savedAppraisalCycle;
  }

  async findAllByOrganizationId(
    organizationId: number,
  ): Promise<AppraisalCycle[]> {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${organizationId} not found`,
      );
    }

    return this.appraisalCycleRepository.find({
      where: {
        organizationId: organization,
        isActive: true,
      },
      relations: ['department'], // Include related department entity
    });
  }

  // Find a single appraisal cycle by ID with isActive check
  async findOneById(id: number): Promise<AppraisalCycle> {
    const appraisalCycle = await this.appraisalCycleRepository.findOne({
      where: {
        id,
        isActive: true,
      },
      relations: ['organizationId', 'department'], // Include related entities
    });

    if (!appraisalCycle) {
      throw new NotFoundException(`Appraisal Cycle with ID ${id} not found`);
    }

    return appraisalCycle;
  }

  // Find all appraisal cycles with isActive check
  async findAll(): Promise<AppraisalCycle[]> {
    return this.appraisalCycleRepository.find({
      where: { isActive: true },
      relations: ['organizationId', 'department'], // Include related entities
    });
  }

  async update(
    updateAppraisalCycleDto: UpdateAppraisalCycleDto,
  ): Promise<AppraisalCycle> {
    const {
      id,
      organizationId,
      department,
      managerRate,
      addAllEmployee,
      updatedBy,
      ...rest
    } = updateAppraisalCycleDto;

    // Find the appraisal cycle
    const appraisalCycle = await this.appraisalCycleRepository.findOne({
      where: { id },
      relations: ['department'], // Include department for comparison
    });

    if (!appraisalCycle) {
      throw new NotFoundException(`Appraisal Cycle with ID ${id} not found`);
    }

    let departmentChanged = false;

    const employee = await this.employeeRepository.findOne({
      where: { id: updatedBy }, // Assuming updatedBy is the employee's ID
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${updatedBy} not found`);
    }

    const employeeName = employee.firstName; // Assuming 'name' is the employee's name field

    // Update Organization if provided
    if (organizationId) {
      const organization = await this.organizationRepository.findOne({
        where: { id: organizationId },
      });
      if (!organization) {
        throw new NotFoundException(
          `Organization with ID ${organizationId} not found`,
        );
      }
      appraisalCycle.organizationId = organization;
    }

    // Update Department if provided
    if (department) {
      const newDepartment = await this.departmentRepository.findOne({
        where: { id: department },
      });
      if (!newDepartment) {
        throw new NotFoundException(
          `Department with ID ${department} not found`,
        );
      }

      // Check if the department has changed
      departmentChanged = newDepartment.id !== appraisalCycle.department.id;
      appraisalCycle.department = newDepartment;
    }

    // Update the addAllEmployee field if provided
    if (addAllEmployee !== undefined) {
      appraisalCycle.addAllEmployee = addAllEmployee;
    }

    if (managerRate) {
      appraisalCycle.managerRate = managerRate;
    }

    // Update other fields
    Object.assign(appraisalCycle, rest);

    // Save the updated appraisal cycle
    const updatedAppraisalCycle =
      await this.appraisalCycleRepository.save(appraisalCycle);

    const roles = await this.roleRepository.find({
      where: {
        name: In(['Manager', 'Team Lead', 'HR']), // Fetch both Manager and Team Lead roles
      },
    });

    if (!roles || roles.length === 0) {
      throw new NotFoundException('Manager or Team Lead roles not found');
    }

    // Extract roleIds
    const roleIds = roles.map((role) => role.id);

    const employeeIds = await this.employeeService.getEmployeeIds(
      [updatedAppraisalCycle.department.id],
      roleIds,
    );

    const notificationData = {
      title: 'New Appraisal Cycle Created',
      content: `${employeeName} has updated the appraisal cycle. Please review the changes.`,
      route: Routes.APPRAISAL, // Define route, or update as needed
    };

    employeeIds.forEach((employeeId) => {
      this.notificationService.createNotification({
        ...notificationData,
        employeeId: employeeId, // Add the roleId to the notification
      });
    });

    // for (const role of roles) {
    //   await this.notificationService.createNotification({
    //     ...notificationData,
    //     roleId: role?.id, // Add the roleId to the notification
    //   });
    // }

    // Handle employeeAppraisalCycles if department has changed or addAllEmployee is true
    if (departmentChanged || updatedAppraisalCycle.addAllEmployee) {
      // Fetch employees in the new department
      const employeesInNewDepartment = await this.employeeRepository.find({
        where: { departmentid: appraisalCycle.department, isActive: true },
      });

      // Delete old employeeAppraisalCycles (if department has changed or addAllEmployee is true)
      await this.employeeAppraisalCycleRepository.delete({
        appraisalCycle: { id },
      });

      // Create new employeeAppraisalCycles
      const newEmployeeAppraisalCycles = await Promise.all(
        employeesInNewDepartment.map(async (employee) => {
          const manager = await this.employeeRepository.findOne({
            where: { personalEmail: employee.reportingTo, isActive: true },
          });

          if (!manager) {
            console.warn(
              `Reporting manager with email ${employee.reportingTo} does not exist.`,
            );
            return null; // Skip this employee if no manager is found
          }
          return this.employeeAppraisalCycleRepository.create({
            appraisalCycle: updatedAppraisalCycle,
            employee,
            department: employee.departmentid,
            managerCanRate: managerRate,
            reviewer: { id: manager.id },
          });
        }),
      );

      const updatedAppraisalCycleWithDepartment =
        await this.employeeAppraisalCycleRepository.save(
          newEmployeeAppraisalCycles,
        );
    }

    // If addAllEmployee is set to false, update employee appraisal cycles to set isActive to false
    if (updatedAppraisalCycle.addAllEmployee === false) {
      await this.employeeAppraisalCycleRepository.update(
        { appraisalCycle: { id } }, // Find all employee cycles related to this appraisal cycle
        { isActive: false }, // Set their isActive flag to false
      );
    }

    return updatedAppraisalCycle;
  }

  async delete(id: number): Promise<AppraisalCycle> {
    // Find the appraisal cycle
    const appraisalCycle = await this.appraisalCycleRepository.findOne({
      where: { id },
    });

    if (!appraisalCycle) {
      throw new NotFoundException(`Appraisal Cycle with ID ${id} not found`);
    }

    // Find all employee-appraisal cycle records linked to this appraisal cycle
    const employeeAppraisalCycles =
      await this.employeeAppraisalCycleRepository.find({
        where: { appraisalCycle: { id }, isActive: true },
      });

    // Soft delete all linked employee-appraisal cycle records
    for (const record of employeeAppraisalCycles) {
      record.isActive = false;
      await this.employeeAppraisalCycleRepository.save(record);
    }

    // Soft delete the appraisal cycle
    appraisalCycle.isActive = false;

    // Save the updated appraisal cycle
    return this.appraisalCycleRepository.save(appraisalCycle);
  }

  async removeEmployeeFromAppraisalCycle(
    employeeId: number[] | number, // This can be a single number or an array of numbers
    appraisalCycleId: number,
  ): Promise<void> {
    // If employeeId is a single number, convert it into an array
    const employeeIdArray = Array.isArray(employeeId)
      ? employeeId
      : [employeeId];

    // Fetch all employeeAppraisalCycle entries matching the given employee IDs and appraisalCycleId
    const employeeAppraisalCycles =
      await this.employeeAppraisalCycleRepository.find({
        where: {
          employee: { id: In(employeeIdArray) }, // Use In() for filtering multiple employee IDs
          appraisalCycle: { id: appraisalCycleId },
        },
        relations: ['employee', 'appraisalCycle'], // Ensure these relations are loaded
      });

    if (employeeAppraisalCycles.length === 0) {
      throw new NotFoundException('No employees found in this Appraisal Cycle');
    }

    // Mark each found employeeAppraisalCycle as inactive
    employeeAppraisalCycles.forEach((cycle) => {
      cycle.isActive = false;
    });

    // Save the updated employeeAppraisalCycles
    await this.employeeAppraisalCycleRepository.save(employeeAppraisalCycles);

    // Send notifications to each employee being removed
    for (const cycle of employeeAppraisalCycles) {
      const notificationData = {
        employeeId: cycle?.employee?.id, // Notification is specific to the employee
        title: 'Removed from Appraisal Cycle',
        content: `You have been removed from the appraisal cycle "${cycle?.appraisalCycle?.name}". Please contact your manager for further details.`,
        route: Routes.APPRAISAL, // Define route, or update as needed
      };

      await this.notificationService.createNotification(notificationData);
    }
  }

  async getActiveEmployeesByAppraisalCycle(
    appraisalCycleId: number,
  ): Promise<Employee[]> {
    // Find the appraisal cycle by ID to ensure it exists
    const appraisalCycle = await this.appraisalCycleRepository.findOne({
      where: { id: appraisalCycleId, isActive: true }, // Ensure the appraisal cycle is active
    });

    if (!appraisalCycle) {
      throw new NotFoundException(
        `Appraisal Cycle with ID ${appraisalCycleId} not found or inactive`,
      );
    }

    // Fetch employees associated with the selected appraisal cycle and filter by active status
    const activeEmployees = await this.employeeAppraisalCycleRepository.find({
      where: {
        appraisalCycle: { id: appraisalCycleId },
        isActive: true, // Filter by active status in the join table
      },
      relations: ['employee'], // Load the related employee details
    });

    // Return the active employees
    return activeEmployees.map(
      (employeeAppraisalCycle) => employeeAppraisalCycle.employee,
    );
  }

  async createAppraisalCycleEmployees(
    createDto: CreateEmployeesToAppraisalDto,
  ) {
    const { employeeId, appraisalCycleId, status = 'pending' } = createDto;

    // Fetch the appraisal cycle details (including the name)
    const appraisalCycle = await this.appraisalCycleRepository.findOne({
      where: { id: appraisalCycleId, isActive: true },
    });

    if (!appraisalCycle) {
      return { message: 'Appraisal cycle does not exist.' };
    }

    const employeesToCreate = [];

    for (const empId of employeeId) {
      // Fetch the employee and their reportingTo email
      const employee = await this.employeeRepository.findOne({
        where: { id: empId, isActive: true },
        relations: ['departmentid'],
      });

      if (!employee || !employee.reportingTo) {
        return {
          message: `Employee with ID ${empId} does not have a valid reportingTo email.`,
        };
      }

      // Fetch the reportingTo (manager) by email
      const manager = await this.employeeRepository.findOne({
        where: { personalEmail: employee.reportingTo, isActive: true },
      });

      if (!manager) {
        return {
          message: `Reporting manager with email ${employee.reportingTo} does not exist.`,
        };
      }

      const reviewerId = manager.id;
      const departmentId = employee?.departmentid?.id;

      // Check if the record already exists
      const existingRecords = await this.employeeAppraisalCycleRepository
        .createQueryBuilder('employeeAppraisalCycle')
        .leftJoinAndSelect('employeeAppraisalCycle.employee', 'employee')
        .where('employeeAppraisalCycle.appraisalCycleId = :appraisalCycleId', {
          appraisalCycleId,
        })
        .andWhere('employeeAppraisalCycle.employeeId = :employeeId', {
          employeeId: empId,
        })
        .andWhere('employeeAppraisalCycle.isActive = :isActive', {
          isActive: true,
        })
        .andWhere('employee.reportingTo = :reportingToEmail', {
          reportingToEmail: employee.reportingTo,
        })
        .getMany();

      if (existingRecords.length === 0) {
        employeesToCreate.push({
          employee: { id: empId },
          appraisalCycle: { id: appraisalCycleId },
          reviewer: { id: reviewerId }, // Automatically assign reviewer ID
          department: { id: departmentId },
          isActive: true,
          status, // Add the status
        });
      }
    }

    if (employeesToCreate.length > 0) {
      await this.employeeAppraisalCycleRepository.save(employeesToCreate);

      for (const employeeData of employeesToCreate) {
        const notificationData = {
          employeeId: employeeData.employee.id, // Send notification to the employee
          title: `New Appraisal Cycle Assigned `,
          content: `Appraisal cycle: ${appraisalCycle.name}. Please check your appraisal details.`,
          route: Routes.MY_APPRAISAL, // Define route for more details
        };

        await this.notificationService.createNotification(notificationData);
      }
      return { message: 'Appraisal cycle employees created successfully.' };
    } else {
      return {
        message: 'All employees are already assigned to this appraisal cycle.',
      };
    }
  }

  async updateAppraisalCycleStatus(
    employeeId: number,
    appraisalCycleId: number,
    status: string,
    rating?: number, // Accept rating as an optional parameter
  ) {
    const employeeAppraisalCycle =
      await this.employeeAppraisalCycleRepository.findOne({
        where: {
          appraisalCycle: { id: appraisalCycleId },
          employee: { id: employeeId },
          isActive: true,
        },
        relations: ['employee', 'appraisalCycle'],
      });

    const appraisalCycleName = employeeAppraisalCycle.appraisalCycle.name;

    if (!employeeAppraisalCycle) {
      return {
        message: `Employee with ID ${employeeId} is not assigned to this appraisal cycle.`,
      };
    }

    // Update status and rating
    employeeAppraisalCycle.status = status;
    employeeAppraisalCycle.rating = rating;

    // Save updated record
    await this.employeeAppraisalCycleRepository.save(employeeAppraisalCycle);

    // Notify Manager and HR for specific statuses
    if (['accepted', 'rejected', 'reReviewed'].includes(status)) {
      const roles = await this.roleRepository.find({
        where: { name: In(['Manager', 'HR', 'Team Lead']) }, // Fetch Manager and HR roles
      });

      const roleIds = roles.map((role) => role.id);

      const employeeIds = await this.employeeService.getEmployeeIds(roleIds);

      employeeIds.forEach((employeeId) => {
        const content =
          status === 'reReviewed'
            ? `The appraisal cycle ${appraisalCycleName} has been Re Reviewed`
            : `The appraisal cycle ${appraisalCycleName} has been ${status} by the employee.`;

        const route =
          status === 'reReviewed' ? Routes.TEAM_APPRAISAL : Routes.MY_REVIEW; // Adjust route as needed

        this.notificationService.createNotification({
          employeeId: employeeId,
          title: `Appraisal ${appraisalCycleName} Status Updated`,
          content,
          route,
        });
      });

      // for (const role of roles) {
      //   const content =
      //     status === 'reReviewed'
      //       ? `The appraisal cycle ${appraisalCycleName} has been Re Reviewed`
      //       : `The appraisal cycle ${appraisalCycleName} has been ${status} by the employee.`;

      //   const route =
      //     status === 'reReviewed' ? Routes.TEAM_APPRAISAL : Routes.MY_REVIEW; // Adjust route as needed

      //   await this.notificationService.createNotification({
      //     roleId: role.id,
      //     title: `Appraisal ${appraisalCycleName} Status Updated`,
      //     content,
      //     route,
      //   });
      // }
    }

    // Notify employee only if status is "completed"
    if (status === 'completed') {
      const content = `Your appraisal cycle ${appraisalCycleName} has been completed. Please check your results.`;

      await this.notificationService.createNotification({
        employeeId,
        title: `Appraisal Cycle ${appraisalCycleName} Completed`,
        content,
        route: Routes.MY_APPRAISAL, // Adjust route if needed
      });
    }

    return {
      message: `Appraisal cycle ${appraisalCycleName} updated successfully for employee with ID ${employeeId}.`,
    };
  }

  async getEmployeesByReviewerAndCycle(
    reviewerId: number,
    appraisalCycleId: number,
  ): Promise<EmployeeAppraisalCycle[]> {
    return this.employeeAppraisalCycleRepository.find({
      where: {
        reviewer: { id: reviewerId },
        appraisalCycle: { id: appraisalCycleId },
        isActive: true,
      },
      relations: ['employee', 'appraisalCycle'], // Add necessary relations
    });
  }

  async getAppraisalByReviewer(
    reviewerId: number,
  ): Promise<EmployeeAppraisalCycle[]> {
    return this.employeeAppraisalCycleRepository.find({
      where: {
        reviewer: { id: reviewerId },
        isActive: true,
      },
      relations: ['employee', 'appraisalCycle'], // Add necessary relations
    });
  }

  async getAppraisalByDepartment(
    departmentId: number,
  ): Promise<EmployeeAppraisalCycle[]> {
    return this.employeeAppraisalCycleRepository.find({
      where: {
        department: { id: departmentId },
        isActive: true,
      },
      relations: ['employee', 'appraisalCycle'], // Add necessary relations
    });
  }

  async getAppraisalByDepartmentAndAppraisal(
    departmentId: number,
    appraisalCycleId: number,
  ): Promise<EmployeeAppraisalCycle[]> {
    return this.employeeAppraisalCycleRepository.find({
      where: {
        department: { id: departmentId },
        appraisalCycle: { id: appraisalCycleId },
        isActive: true,
      },
      relations: ['employee', 'appraisalCycle'], // Add necessary relations
    });
  }

  // async getAppraisalByEmployee(
  //   employeeId: number,
  // ): Promise<EmployeeAppraisalCycle[]> {
  //   const date = await this.employeeAppraisalCycleRepository.find({
  //     where: {
  //       employee: { id: employeeId },
  //       isActive: true,
  //     },
  //     relations: ['appraisalCycle', 'employee'], // Add necessary relations
  //   });

  //   return date;
  // }

  async getAppraisalByEmployee(
    employeeId: number,
  ): Promise<EmployeeAppraisalCycle[]> {
    const data = await this.employeeAppraisalCycleRepository
      .createQueryBuilder('appraisal')
      .leftJoinAndSelect('appraisal.appraisalCycle', 'appraisalCycle')
      .leftJoinAndSelect('appraisal.employee', 'employee')
      .where('employee.id = :employeeId', { employeeId })
      .andWhere(
        new Brackets((qb) => {
          qb.where('appraisal.isActive = true').orWhere(
            'appraisal.status = :completedStatus',
            { completedStatus: 'completed' },
          );
        }),
      )
      .orderBy('appraisal.isActive', 'DESC')
      .getMany();

    return data;
  }

  async updateStatus(dto: UpdateAppraisalCycleDto): Promise<AppraisalCycle> {
    const { id, status } = dto;

    const cycle = await this.appraisalCycleRepository.findOne({
      where: { id },
    });

    if (!cycle) {
      throw new NotFoundException(`Appraisal cycle with ID ${id} not found`);
    }

    cycle.status = status; // Update status only if provided
    cycle.updated_on = new Date(); // Update timestamp

    // Save the updated cycle
    const updatedCycle = await this.appraisalCycleRepository.save(cycle);

    // Fetch employees associated with the appraisal cycle
    const employeesInCycle = await this.employeeAppraisalCycleRepository.find({
      where: { appraisalCycle: { id }, isActive: true },
      relations: ['employee'], // Include employee relation
    });

    if (dto?.status === 'closed') {
      for (const emp of employeesInCycle) {
        emp.isActive = false;
        await this.employeeAppraisalCycleRepository.save(emp);
      }
    }

    // Fetch roles (Manager, Team Lead, HR)
    const roles = await this.roleRepository.find({
      where: {
        name: In(['Manager', 'Team Lead', 'HR']), // Fetch both Manager and Team Lead roles
      },
    });

    if (!roles || roles.length === 0) {
      throw new NotFoundException('Manager or Team Lead roles not found');
    }

    // Extract roleIds
    const roleIds = roles.map((role) => role.id);

    // Notification content based on cycle status
    const statusContent =
      status === 'review-completed'
        ? 'Review has been completed. Please check your appraisal results.'
        : `Appraisal cycle for your team member has been updated to "${cycle.status}". Please check for further details.`;

    for (const role of roles) {
      // Set route based on role
      let route = Routes.MY_REVIEW; // Default route
      if (role.name === 'Manager' || role.name === 'HR') {
        route = Routes.TEAM_APPRAISAL; // Set to  TEAM_APPRAISAL for Manager or HR
      }

      const roleNotificationData = {
        roleId: role.id, // Send notification to the role
        title: `Appraisal Cycle Status Updated`,
        content: statusContent, // Dynamic content based on status
        route: route, // Conditional route
      };

      // Send notification to the role
      await this.notificationService.createNotification(roleNotificationData);
    }

    // Create notification promises for employees
    const notificationPromises = employeesInCycle.map(
      async (employeeAppraisalCycle) => {
        const employeeId = employeeAppraisalCycle.employee.id;

        // Notification for employee
        const employeeNotificationData = {
          employeeId,
          title: `Appraisal Cycle Status Updated`,
          content:
            status === 'review-completed'
              ? 'Your appraisal review has been completed. Please check your appraisal results.'
              : `Appraisal cycle has been updated to "${cycle.status}". Please check for further details.`,
          route: Routes.DASHBOARD, // Adjust route if needed
        };

        // Send notification to employee
        await this.notificationService.createNotification(
          employeeNotificationData,
        );
      },
    );

    // Wait for all notifications to be sent
    await Promise.all(notificationPromises);

    return updatedCycle;
  }

  async getEmployeeIsAlreadyInAppraisal(
    departmentId: number,
  ): Promise<EmployeeAppraisalCycle[]> {
    if (!Number.isInteger(departmentId)) {
      throw new Error('Invalid department ID provided.');
    }
    const currentDate = new Date();
    return this.employeeAppraisalCycleRepository.find({
      where: {
        appraisalCycle: {
          status: Not('closed'),
          // endDate: MoreThan(currentDate),
        },
        department: { id: departmentId },
        isActive: true,
      },
      relations: ['employee', 'appraisalCycle'],
      select: {
        employee: {
          id: true,
          firstName: true,
        },
      },
    });
  }
}
