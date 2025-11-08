import { generateProfileImageBuffer } from 'helper/generateImage';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Employee } from '../employee/entities/employee.entity';
import { Equal, In, Not, Repository, ILike } from 'typeorm';
import { ListEmployee } from './dto/list-employee.dto';
import { Organization } from '../organization/entities/organization.entity';
import { AuthService } from 'modules/auth/auth.service';
import { CreateUserDto } from 'modules/auth/dto/create-user.dto';
import { EmailService } from 'email/email.service';
import { Project } from 'modules/project/projects/entities/project.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private authService: AuthService,
    private readonly emailService: EmailService,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Designation)
    private readonly designationRepository: Repository<Designation>,
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  private generateRandomPassword(length: number): string {
    const charset =
      'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
    let password = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }
    return password;
  }

  async bulkCreate(employeesData: CreateEmployeeDto[]) {
    const queryRunner =
      this.employeeRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const createdEmployees = [];

      for (const createEmployeeDto of employeesData) {
        const randomPassword = this.generateRandomPassword(6);
        const email = createEmployeeDto.personalEmail;
        const name = `${createEmployeeDto.firstName} ${createEmployeeDto.lastName}`;
        const profilePictureBase64 = createEmployeeDto.photo
          ? createEmployeeDto.photo
          : generateProfileImageBuffer(name);

        if (
          !createEmployeeDto.personalEmail ||
          !createEmployeeDto.officialEmail
        ) {
          throw new BadRequestException(
            'Email addresses are required for all employees',
          );
        }

        // Check if the user already exists in the Auth table
        const existingUser = await this.authService.findByEmail(email);
        if (existingUser) {
          throw new BadRequestException(
            `User with email ${email} already exists in the system.`,
          );
        }

        // Use queryRunner for employee creation
        const employee = queryRunner.manager.create(Employee, {
          ...createEmployeeDto,
          departmentid: { id: createEmployeeDto.department_id },
          designationid: { id: createEmployeeDto.designation_id },
          photo: profilePictureBase64,
        });

        await queryRunner.manager.save(employee);

        // Check if email already exists in DB
        const existingEmail = await this.employeeRepository.findOne({
          where: {
            personalEmail: createEmployeeDto.personalEmail,
            organizationId: createEmployeeDto.organizationId,

            isActive: true,
          },
        });
        if (existingEmail) {
          throw new BadRequestException(
            `Employee with personal email ${createEmployeeDto.personalEmail} already exists.`,
          );
        }

        const existingOfficialEmail = await this.employeeRepository.findOne({
          where: {
            officialEmail: createEmployeeDto.officialEmail,
            organizationId: createEmployeeDto.organizationId,

            isActive: true,
          },
        });
        if (existingOfficialEmail) {
          throw new BadRequestException(
            `Employee with official email ${createEmployeeDto.officialEmail} already exists.`,
          );
        }

        // Check if mobile number already exists in DB
        const existingMobile = await this.employeeRepository.findOne({
          where: {
            mobileNumber: createEmployeeDto.mobileNumber,
            organizationId: createEmployeeDto.organizationId,

            isActive: true,
          },
        });
        if (existingMobile) {
          throw new BadRequestException(
            `Employee with mobile number ${createEmployeeDto.mobileNumber} already exists.`,
          );
        }

        // Check if employeeId is already used within this organization
        const existingEmployeeId = await this.employeeRepository
          .createQueryBuilder('employee')
          .where('LOWER(employee.employeeId) = LOWER(:employeeId)', {
            employeeId: createEmployeeDto.employeeId,
          })
          .andWhere('employee.organizationId = :organizationId', {
            organizationId: createEmployeeDto.organizationId,
          })
          .andWhere('employee.isActive = :isActive', { isActive: true })
          .getOne();

        if (existingEmployeeId) {
          throw new BadRequestException(
            `An employee with ID ${createEmployeeDto.employeeId} already exists in this organization.`,
          );
        }

        // Create the user in the auth system after employee creation
        const createUserDto: CreateUserDto = {
          username: createEmployeeDto.firstName,
          password: randomPassword,
          email: createEmployeeDto.personalEmail,
          roleId: createEmployeeDto.roleId,
        };

        await this.authService.createUser(createUserDto);
        createdEmployees.push(employee);

        // Send the email with the password
        await this.emailService.sendPasswordEmail(email, randomPassword, name);
      }

      // Commit the transaction after both employee and user creation
      await queryRunner.commitTransaction();

      return {
        message: 'OK',
        status: 'success',
        data: createdEmployees,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(error || String(error));
    } finally {
      await queryRunner.release();
    }
  }

  async create(createEmployeeDto: CreateEmployeeDto) {
    const randomPassword = generateRandomPassword(6); // Generate a random password
    const email = createEmployeeDto.personalEmail; // Assuming your DTO has an email property
    const name = `${createEmployeeDto.firstName} ${createEmployeeDto.lastName}`; // Full name

    function generateRandomPassword(length: number): string {
      const charset =
        'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
      let password = '';
      for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        password += charset[randomIndex];
      }
      return password;
    }

    const queryRunner =
      this.employeeRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Step 1: Fetch the organization and license details
      const organization = await this.organizationRepository.findOne({
        where: { id: createEmployeeDto.organizationId },
        // relations: ['license'],
      });

      if (!organization) {
        throw new BadRequestException(
          `Organization with ID ${createEmployeeDto.organizationId} does not exist.`,
        );
      }

      // Step 2: Check if the number of employees exceeds the license limit
      // const employeeCount = await this.employeeRepository.count({
      //   where: {
      //     organizationId: createEmployeeDto.organizationId,
      //     isActive: true,
      //   },
      // });

      // if (employeeCount >= organization.license.numberOfEmployees) {
      //   throw new BadRequestException({
      //     message: 'EMPLOYEE_LIMIT_REACHED',
      //   });
      // }

      // Ensure valid user data
      if (
        !createEmployeeDto.personalEmail ||
        !createEmployeeDto.officialEmail ||
        !createEmployeeDto.mobileNumber // Ensure that all required fields are passed
      ) {
        throw new BadRequestException(
          'Email addresses and mobile number are required',
        );
      }

      // Check if personalEmail is unique
      const existingEmail = await this.employeeRepository.findOne({
        where: {
          personalEmail: createEmployeeDto.personalEmail,
          organizationId: createEmployeeDto.organizationId,
          isActive: true,
        },
      });
      if (existingEmail) {
        throw new BadRequestException(
          `An employee with email ${createEmployeeDto.personalEmail} already exists.`,
        );
      }

      const existingOfficialEmail = await this.employeeRepository.findOne({
        where: {
          officialEmail: createEmployeeDto.officialEmail,
          organizationId: createEmployeeDto.organizationId,

          isActive: true,
        },
      });
      if (existingOfficialEmail) {
        throw new BadRequestException(
          `Employee with official email ${createEmployeeDto.officialEmail} already exists.`,
        );
      }

      // Step 0: Check if employeeId already exists within the organization
      const existingEmployeeId = await this.employeeRepository
        .createQueryBuilder('employee')
        .where('LOWER(employee.employeeId) = LOWER(:employeeId)', {
          employeeId: createEmployeeDto.employeeId,
        })
        .andWhere('employee.organizationId = :organizationId', {
          organizationId: createEmployeeDto.organizationId,
        })
        .andWhere('employee.isActive = :isActive', { isActive: true })
        .getOne();

      if (existingEmployeeId) {
        throw new BadRequestException(
          `An employee with ID ${createEmployeeDto.employeeId} already exists in this organization.`,
        );
      }

      // Check if mobileNumber is unique
      const existingMobileNumber = await this.employeeRepository.findOne({
        where: { mobileNumber: createEmployeeDto.mobileNumber, isActive: true },
      });
      if (existingMobileNumber) {
        throw new BadRequestException(
          `An employee with mobile number ${createEmployeeDto.mobileNumber} already exists.`,
        );
      }

      const existingUser = await this.authService.findByEmail(email);

      if (existingUser) {
        throw new BadRequestException(
          `User with email ${email} already exists in the system.`,
        );
      }

      const department = await this.departmentRepository.findOne({
        where: { id: createEmployeeDto.department_id, isActive: true },
      });
      if (!department) {
        throw new BadRequestException(
          `Department with ID ${createEmployeeDto.department_id} does not exist.`,
        );
      }

      // Validate designation_id
      const designation = await this.designationRepository.findOne({
        where: { id: createEmployeeDto.designation_id, isActive: true },
      });
      if (!designation) {
        throw new BadRequestException(
          `Designation with ID ${createEmployeeDto.designation_id} does not exist.`,
        );
      }

      const employee = this.employeeRepository.create({
        ...createEmployeeDto,
        departmentid: department,
        designationid: designation,
      });

      const createUserDto: CreateUserDto = {
        username: createEmployeeDto.firstName, // or officialEmail based on your preference
        password: randomPassword, // Generate or prompt for a password securely
        email: createEmployeeDto.personalEmail,
        roleId: createEmployeeDto.roleId,
      };

      // Attempt to create the user
      const userCreationResponse =
        await this.authService.createUser(createUserDto);

      await this.employeeRepository.save(employee);

      // Commit transaction
      await queryRunner.commitTransaction();

      await this.emailService.sendPasswordEmail(email, randomPassword, name);
      return employee;
    } catch (error) {
      // Rollback transaction if any error occurs
      await queryRunner.rollbackTransaction();
      console.error('Error creating employee:', error);
      throw new BadRequestException(error);
    } finally {
      await queryRunner.release();
    }
  }

  async createAdmin(
    name: string,
    email: string,
    orgId: number,
    roleId: number,
  ) {
    const randomPassword = this.generateRandomPassword(6);

    const queryRunner =
      this.employeeRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Check if email already exists

      const existingAdminName = await this.employeeRepository.findOne({
        where: { firstName: ILike(name), isActive: true },
      });

      if (existingAdminName) {
        throw new BadRequestException(
          `Admin with name ${name} already exists.`,
        );
      }

      const existingAdmin = await this.employeeRepository.findOne({
        where: { personalEmail: ILike(email), isActive: true },
      });
      if (existingAdmin) {
        throw new BadRequestException(
          `Admin with email ${email} already exists.`,
        );
      }

      const organizationData = await this.organizationRepository.findOne({
        where: { id: orgId },
        // relations: ['license'],
      });

      // Create user for admin
      const createUserDto: CreateUserDto = {
        username: name,
        password: randomPassword,
        email: email,
        roleId: roleId, // or your predefined ADMIN roleId
      };

      const userResponse = await this.authService.createUser(createUserDto);

      // Create simplified employee record or admin record
      const employee = this.employeeRepository.create({
        firstName: name,
        personalEmail: email,
        organizationId: orgId,
        roleId: roleId,
      });

      await this.employeeRepository.save(employee);
      await queryRunner.commitTransaction();

      await this.emailService.sendAdminWelcomeEmail(
        email,
        randomPassword,
        name,
        organizationData,
      );
      return employee;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(error || 'Error creating admin');
    } finally {
      await queryRunner.release();
    }
  }

  async getAllAdmins(adminRoleId: number) {
    const admins = await this.employeeRepository.find({
      where: { roleId: adminRoleId, isActive: true },
      relations: ['organization', 'role'], // Join related entities
      order: { firstName: 'ASC' },
    });

    return admins.map((admin) => ({
      id: admin?.id,
      name: admin?.firstName,
      email: admin.personalEmail,
      organization: admin.organization || '',
      role: admin.role || '',
    }));
  }

  async update(updateEmployeeDto: UpdateEmployeeDto) {
    const {
      id,
      department_id,
      designation_id,
      roleId,
      firstName,
      ...updateData
    } = updateEmployeeDto;

    try {
      const employee = await this.employeeRepository.findOne({
        where: { id },
        relations: ['departmentid', 'designationid'], // Include relations for department and designation
      });

      if (!employee) {
        throw new BadRequestException(`Employee with ID ${id} not found`);
      }

      if (roleId) {
        const role = await this.roleRepository.findOne({
          where: { id: roleId, activeFlag: 1 },
        });

        if (role) {
          employee.role = role;
        } else {
          throw new BadRequestException(`Role with ID ${role?.id} not found`);
        }
      }

      // If departmentId or designationId is provided, find the respective department and designation
      if (department_id) {
        const department = await this.departmentRepository.findOne({
          where: { id: department_id, isActive: true },
        });

        if (department) {
          employee.departmentid = department; // Update the department relation
        } else {
          throw new BadRequestException(
            `Department with ID ${department_id} not found`,
          );
        }
      }

      if (designation_id) {
        const designation = await this.designationRepository.findOne({
          where: { id: designation_id },
        });
        if (designation) {
          employee.designationid = designation; // Update the designation relation
        } else {
          throw new BadRequestException(
            `Designation with ID ${designation_id} not found`,
          );
        }
      }

      const employeeId = id; // or get from route param

      // Check if personalEmail is already used by another employee
      if (updateEmployeeDto?.personalEmail) {
        const existingEmail = await this.employeeRepository.findOne({
          where: {
            personalEmail: updateEmployeeDto.personalEmail,
            organizationId: updateEmployeeDto.organizationId,
            isActive: true,
            id: Not(employeeId), // exclude the current employee
          },
        });

        if (existingEmail) {
          throw new BadRequestException(
            `An employee with email ${updateEmployeeDto.personalEmail} already exists.`,
          );
        }
      }

      // Same logic for officialEmail
      if (updateEmployeeDto.officialEmail) {
        const existingOfficialEmail = await this.employeeRepository.findOne({
          where: {
            officialEmail: updateEmployeeDto.officialEmail,
            organizationId: updateEmployeeDto.organizationId,
            isActive: true,
            id: Not(employeeId), // exclude the current employee
          },
        });

        if (existingOfficialEmail) {
          throw new BadRequestException(
            `Employee with official email ${updateEmployeeDto.officialEmail} already exists.`,
          );
        }
      }

      // And same for mobileNumber
      if (updateEmployeeDto.mobileNumber) {
        const existingMobileNumber = await this.employeeRepository.findOne({
          where: {
            mobileNumber: updateEmployeeDto.mobileNumber,
            isActive: true,
            id: Not(employeeId), // exclude the current employee
          },
        });

        if (existingMobileNumber) {
          throw new BadRequestException(
            `An employee with mobile number ${updateEmployeeDto.mobileNumber} already exists.`,
          );
        }
      }
      // Step 0: Check if employeeId already exists within the organization
      if (updateEmployeeDto.employeeId) {
        const existingEmployeeId = await this.employeeRepository
          .createQueryBuilder('employee')
          .where('LOWER(employee.employeeId) = LOWER(:employeeId)', {
            employeeId: updateEmployeeDto.employeeId,
          })
          .andWhere('employee.organizationId = :organizationId', {
            organizationId: updateEmployeeDto.organizationId,
          })
          .andWhere('employee.isActive = :isActive', { isActive: true })
          .andWhere('employee.id != :id', { id: updateEmployeeDto.id }) // 👈 exclude current employee
          .getOne();

        if (existingEmployeeId) {
          throw new BadRequestException(
            `An employee with ID ${updateEmployeeDto.employeeId} already exists in this organization.`,
          );
        }
      }

      // Update the employee with other data
      Object.assign(employee, updateData);

      // Set the updatedOn timestamp to the current date
      employee.updatedOn = new Date(); // Ensure to set this field

      if (roleId) {
        const user = await this.authService.findByEmail(employee.personalEmail);

        if (user) {
          const role = await this.roleRepository.findOne({
            where: { id: roleId },
          });

          if (!role) {
            throw new BadRequestException(`Role with ID ${roleId} not found`);
          }
          user.role = role; // Assign the full Role entity
          await this.authService.updateUser(user); // Update user with new role
        } else {
          throw new BadRequestException(
            `User associated with Employee ID ${id} not found`,
          );
        }
      }

      if (firstName) {
        const user = await this.authService.findByEmail(employee.personalEmail);

        if (user) {
          user.username = firstName; // Assign the full Role entity
          employee.firstName = firstName;
          await this.authService.updateUser(user); // Update user with new role
        } else {
          throw new BadRequestException(
            `User associated with Employee ID ${id} not found`,
          );
        }
      }

      // Save the updated employee
      return this.employeeRepository.save(employee);
    } catch (error) {
      console.error('Error creating employee:', error);
      throw new BadRequestException(error);
    }
  }

  async findAll() {
    return this.employeeRepository
      .createQueryBuilder('emp')
      .innerJoinAndSelect('emp.organization', 'org') // Adjust this based on your entity setup
      .select([
        'emp.id',
        'emp.firstName',
        'emp.lastName',
        'emp.mobileNumber',
        'emp.personalEmail',
        'emp.employeeId',
        'emp.officialEmail',
        'emp.roleId',
        'emp.location',
        'emp.department',
        'emp.organizationId',
        'emp.designation',
        'emp.reportingTo',
        'emp.dateOfBirth', // added for completeness
        'emp.presentAddress', // added for completeness
        'emp.permanentAddress', // added for completeness
        'emp.fatherName', // added for completeness
        'emp.motherName', // added for completeness
        'emp.employeeStatus', // added for completeness
        'emp.gender', // added for completeness
        'emp.photo', // added for completeness
        'emp.employeeType', // added for completeness
        'emp.employeeLevel', // added for completeness
        'emp.dateOfJoining', // added for completeness
        'emp.workExperience', // added for completeness
        'emp.maritalStatus', // added for completeness
        'emp.bloodGroup', // added for completeness
        'emp.emergencyContactPerson', // added for completeness
        'emp.relationship', // added for completeness
        'emp.contactNumber', // added for completeness
        'emp.isReportingManager',
      ])
      .where('emp.isActive = :isActive', { isActive: true }) // Add this line

      .getMany();
  }

  async findOne(id: number) {
    const employee = await this.employeeRepository.findOne({
      where: { id, isActive: true }, // Ensure isActive is true
      relations: ['organization', 'departmentid', 'designationid'], // Ensure the relation name matches your Employee entity
    });

    if (!employee) {
      throw new NotFoundException(`Active employee with ID ${id} not found`); // Updated message for clarity
    }

    // Return the employee data with the necessary transformations
    return {
      ...employee,
      departmentId: employee.departmentid?.id || null, // Add departmentId
      designationId: employee.designationid?.id || null, // Add designationId
      departmentid: undefined, // Remove the relation object
      designationid: undefined, // Remove the relation object
      organization: {
        ...employee.organization,
        logo: undefined, // Exclude the logo field from the organization object
      },
    };
  }

  async findReportingManager() {
    const employee = await this.employeeRepository.findOne({
      where: { isActive: true, isReportingManager: true },
      select: ['personalEmail'],
    });

    if (!employee) {
      throw new NotFoundException(`Active employee not found`); // Updated message for clarity
    }
    return employee.personalEmail;
  }

  async findEmployeebyOrgId(id: number): Promise<Employee[]> {
    const employees = await this.employeeRepository.find({
      where: { organizationId: id, isActive: true }, // Ensure only active employees are fetched
      relations: ['organization', 'departmentid', 'designationid'], // Include organization relation if needed
      order: { createdOn: 'DESC' },
    });

    // Map the response to add departmentId and designationId
    return employees.map((employee) => ({
      ...employee,
      departmentId: employee.departmentid?.id || null, // Add departmentId
      designationId: employee.designationid?.id || null, // Add designationId
      departmentid: undefined, // Remove the relation object
      designationid: undefined, // Remove the relation object
      organization: {
        ...employee.organization,
        logo: undefined,
      },
    }));
  }

  async remove(id: number) {
    // Find the employee by ID
    const employee = await this.employeeRepository.findOne({ where: { id } });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    // Set the isActive property to false
    employee.isActive = false;

    // Save the updated employee
    await this.employeeRepository.save(employee);

    // Update the isActive property in the user table
    const user = await this.authService.findByEmail(employee.personalEmail); // Assuming you have the personalEmail available

    if (user) {
      user.isActive = false; // Set isActive to false
      await this.authService.updateUser(user); // You should implement this method in AuthService
    }
  }

  async countActiveEmployees(orgId: number): Promise<number> {
    return this.employeeRepository.count({
      where: {
        isActive: true, // Adjust this condition based on your logic
        organization: { id: orgId },
      },
    });
  }

  async getByDepartmentId(departmentId: number): Promise<Employee[]> {
    const employee = await this.employeeRepository.find({
      where: { departmentid: { id: Equal(departmentId) } }, // Query by the department's id
    });
    return employee;
  }

  async getEmailById(employeeId: number): Promise<{
    email: string;
    firstName: string;
    lastName: string;
    managerEmail: string | null;
  }> {
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, isActive: true },
      // relations: ['reportingTo'], // Include reportingManager in the query
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }

    return {
      email: employee.personalEmail, // or employee.officialEmail based on your requirements
      firstName: employee.firstName, // Assuming 'firstName' is a field in Employee entity
      lastName: employee.lastName, // Assuming 'lastName' is a field in Employee entity
      managerEmail: employee.reportingTo,
    };
  }

  // Method to get employee IDs based o n departmentId and/or roleId
  async getEmployeeIds(
    departmentIds?: number[], // Accept arrays of department IDs
    roleIds?: number[], // Accept arrays of role IDs
  ): Promise<number[]> {
    const whereCondition: any = {};

    if (departmentIds && departmentIds.length > 0) {
      whereCondition.departmentid = { id: In(departmentIds) };
    }

    if (roleIds && roleIds.length > 0) {
      whereCondition.role = { id: In(roleIds) };
    }

    const employees = await this.employeeRepository.find({
      where: whereCondition,
      select: ['id'],
    });

    return employees.map((employee) => employee.id);
  }

  // async checkLicenseAvailability(orgId: number) {
  //   const organization = await this.organizationRepository.findOne({
  //     where: { id: orgId },
  //     relations: ['license'],
  //   });

  //   if (!organization) {
  //     throw new BadRequestException('Organization not found');
  //   }

  //   const currentCount = await this.employeeRepository.count({
  //     where: { organizationId: orgId, isActive: true },
  //   });

  //   const isAvailable = currentCount < organization.numberOfEmployees;

  //   return {
  //     isAvailable,
  //     currentCount,
  //     limit: organization.numberOfEmployees,
  //   };
  // }
}
