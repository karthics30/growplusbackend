import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateRequirementDto } from './dto/create-requirement.dto';
import { UpdateRequirementDto } from './dto/update-requirement.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Department } from './entities/department.entity';
import { ILike, LessThan, Not, Repository } from 'typeorm';
import { Requirement } from './entities/requirement.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { Designation } from './entities/designation.entity';
import { CreateDesignationDto } from './dto/create-designation.dto';
import { UpdateDesignationDto } from './dto/update-designation.dto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CandidateApplication } from '../candidate_application/entities/candidate_application.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Injectable()
export class RequirementService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    @InjectRepository(Designation)
    private readonly designationRepository: Repository<Designation>,
    @InjectRepository(Requirement)
    private readonly requirementRepository: Repository<Requirement>,
    @InjectRepository(CandidateApplication)
    private readonly candidateApplicationRepository: Repository<CandidateApplication>,
    @InjectRepository(Organization)
    private readonly organization: Repository<Organization>,
  ) {}

  //Department
  async createDepartment(
    createDepartmentDto: CreateDepartmentDto,
  ): Promise<Department> {
    try {
      // Find the organization entity using the organizationId from the DTO
      const organization = await this.organization.findOne({
        where: { id: createDepartmentDto.organizationId },
      });

      if (!organization) {
        throw new Error(
          `Organization with ID ${createDepartmentDto.organizationId} not found`,
        );
      }

      // Step 2: Check for duplicate department (case-insensitive)
      const existingDepartment = await this.departmentRepository
        .createQueryBuilder('department')
        .where('LOWER(department.department) = LOWER(:deptName)', {
          deptName: createDepartmentDto.department,
        })
        .andWhere('department.organizationId = :orgId', {
          orgId: createDepartmentDto.organizationId,
        })
        .andWhere('department.isActive = :isActive', {
          isActive: true,
        })
        .getOne();

      if (existingDepartment) {
        throw new BadRequestException(
          `A department named '${createDepartmentDto.department}' already exists in this organization. Please use a different name.`,
        );
      }

      // Create a new department entity by passing the DTO properties and the fetched organization entity
      const department = this.departmentRepository.create({
        department: createDepartmentDto.department,
        description: createDepartmentDto.description,
        organizationId: organization, // Assign the full Organization entity to the department
      });

      // Save the department
      return await this.departmentRepository.save(department);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  findActiveDepartment(): Promise<Department[]> {
    return this.departmentRepository.find({
      where: {
        isActive: true,
      },
    });
  }

  async findAllDepartment(): Promise<Department[]> {
    try {
      return await this.departmentRepository.find();
    } catch (error) {
      // Handle the error appropriately
      throw new Error('Error fetching departments: ' + error);
    }
  }

  async findOneDepartment(id: number): Promise<Department> {
    const assetType = await this.departmentRepository.findOne({
      where: { id, isActive: true },
    });
    if (!assetType) {
      throw new NotFoundException(
        `Department with ID ${id} not found or is inactive`,
      );
    }
    return assetType;
  }

  async findOneAllDepartment(id: number): Promise<Department[]> {
    const assetType = await this.departmentRepository.find({});
    if (!assetType) {
      throw new NotFoundException(
        `Department with ID ${id} not found or is inactive`,
      );
    }
    return assetType;
  }

  async deactivateDepartment(id: number): Promise<Department> {
    const departmentData = await this.departmentRepository.findOne({
      where: { id, isActive: true },
    });
    if (!departmentData) {
      throw new NotFoundException(
        `Department with ID ${id} not found or is inactive`,
      );
    }
    departmentData.isActive = false;
    return this.departmentRepository.save(departmentData);
  }

  async updateDepartment(updatedDepartmentDto: UpdateDepartmentDto) {
    const { id, department, ...rest } = updatedDepartmentDto;

    const departmentData = await this.departmentRepository.findOne({
      where: { id },
      relations: ['organizationId'],
    });

    if (!departmentData) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    // Check for duplicate department name in the same organization, excluding current ID
    const existingDepartment = await this.departmentRepository.findOne({
      where: {
        department: ILike(department),
        id: Not(id), // Exclude current record
        organizationId: departmentData.organizationId,
        isActive: true,
      },
    });

    if (existingDepartment) {
      throw new BadRequestException(
        `A department named '${department}' already exists in this organization. Please use a different name.`,
      );
    }

    // Merge updated values
    Object.assign(departmentData, { department, ...rest });

    return this.departmentRepository.save(departmentData);
  }

  async getDepartmentsByOrg(orgId: number): Promise<Department[]> {
    return this.departmentRepository.find({
      where: { organizationId: { id: orgId }, isActive: true },
    });
  }

  //Designation

  async createDesignation(
    createDesignationDto: CreateDesignationDto,
  ): Promise<Designation> {
    try {
      // Check if organization exists
      const organization = await this.organization.findOne({
        where: { id: createDesignationDto.organizationId, isActive: true },
      });

      if (!organization) {
        throw new NotFoundException(
          `Organization with ID ${createDesignationDto.organizationId} not found.`,
        );
      }

      // Check for duplicate designation (case-insensitive) within same org
      const existingDesignation = await this.designationRepository.findOne({
        where: {
          designation: ILike(createDesignationDto.designation),
          organizationId: { id: createDesignationDto.organizationId },
          isActive: true,
        },
      });

      if (existingDesignation) {
        throw new ConflictException(
          `A designation named '${createDesignationDto.designation}' already exists in this organization. Please use a different name.`,
        );
      }

      // Create and save new designation
      const designation = this.designationRepository.create({
        designation: createDesignationDto.designation,
        description: createDesignationDto.description,
        organizationId: organization,
      });

      return await this.designationRepository.save(designation);
    } catch (error) {
      // Return clean error to frontend
      throw new ConflictException(error);
    }
  }

  async findActiveDesignation(): Promise<Designation[]> {
    return await this.designationRepository.find({
      where: {
        isActive: true,
      },
    });
  }
  async findOneDesignation(id: number): Promise<Designation> {
    const assetType = await this.designationRepository.findOne({
      where: { id, isActive: true },
    });
    if (!assetType) {
      throw new NotFoundException(
        `Designation with ID ${id} not found or is inactive`,
      );
    }
    return assetType;
  }
  async deactivateDesignation(id: number): Promise<Designation> {
    const departmentData = await this.designationRepository.findOne({
      where: { id, isActive: true },
    });
    if (!departmentData) {
      throw new NotFoundException(
        `Designation with ID ${id} not found or is inactive`,
      );
    }
    departmentData.isActive = false;
    return this.designationRepository.save(departmentData);
  }
  async getDesignationsByOrg(orgId: number): Promise<Designation[]> {
    return this.designationRepository.find({
      where: { organizationId: { id: orgId }, isActive: true },
    });
  }
  async updateDesignation(updatedDesignationDto: UpdateDesignationDto) {
    const { id, designation, ...rest } = updatedDesignationDto;

    const designationData = await this.designationRepository.findOne({
      where: { id },
      relations: ['organizationId'],
    });

    if (!designationData) {
      throw new NotFoundException(`Designation with ID ${id} not found`);
    }

    // Check for duplicate designation name (case-insensitive), excluding the current ID, and within the same org
    const existingDesignation = await this.designationRepository.findOne({
      where: {
        designation: ILike(designation),
        id: Not(id), // Exclude current record
        organizationId: designationData.organizationId,
        isActive: true,
      },
    });

    if (existingDesignation) {
      throw new ConflictException(
        `A designation named '${designation}' already exists in this organization. Please use a different name.`,
      );
    }

    Object.assign(designationData, { designation, ...rest });

    return this.designationRepository.save(designationData);
  }

  //Requirement

  async create(
    createRequirementDto: CreateRequirementDto,
  ): Promise<Requirement> {
    try {
      // Ensure organization exists
      const organization = await this.organization.findOne({
        where: { id: createRequirementDto.organizationId, isActive: true },
      });
      if (!organization) {
        throw new Error('Organization not found');
      }

      // Create the requirement entity and assign the full organization object
      const requirement = this.requirementRepository.create({
        ...createRequirementDto,
        organizationId: organization,
      });

      return await this.requirementRepository.save(requirement);
    } catch (error) {
      throw new InternalServerErrorException(
        `Error creating requirement: ${error}`,
      );
    }
  }

  async update(
    updatedRequirementDto: UpdateRequirementDto,
  ): Promise<Requirement> {
    const { id, ...updateData } = updatedRequirementDto;
    const requirement = await this.requirementRepository.findOne({
      where: { id: +id },
    });

    if (!requirement) {
      throw new NotFoundException(`Requirement with ID ${id} not found`);
    }

    Object.assign(requirement, updateData);
    return await this.requirementRepository.save(requirement);
  }

  async findAll(): Promise<Requirement[]> {
    return this.requirementRepository.find({
      where: { status: 'open', isActive: true }, // Filter by 'open' status
    });
  }
  async findOne(id: number): Promise<Requirement> {
    const requirement = await this.requirementRepository.findOne({
      where: { id, isActive: true },
    });

    if (!requirement) {
      throw new Error('Requirement not found.');
    }

    return requirement;
  }

  async deactivate(id: number): Promise<Requirement> {
    const requirement = await this.requirementRepository.findOne({
      where: { id, isActive: true },
    });

    if (!requirement) {
      throw new NotFoundException(
        `Requirement with ID ${id} not found or is inactive`,
      );
    }
    requirement.isActive = false;
    return this.requirementRepository.save(requirement);
  }

  async findOpenRequirements(organizationId: number): Promise<Requirement[]> {
    return this.requirementRepository.find({
      where: {
        status: 'open',
        isActive: true,
        organizationId: { id: organizationId },
      },
    });
  }

  async findOpenRequirementsCount(organizationId: number): Promise<number> {
    return this.requirementRepository.count({
      where: {
        status: 'open',
        isActive: true,
        organizationId: { id: organizationId },
      },
    });
  }

  async findClosedRequirements(organizationId: number): Promise<Requirement[]> {
    return this.requirementRepository.find({
      where: {
        status: 'closed',
        isActive: true,
        organizationId: { id: organizationId },
      },
    });
  }

  async findRequirementPositions(): Promise<Requirement[]> {
    return this.requirementRepository.find({
      select: ['id', 'designation', 'department'],
    });
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT) // Runs every day at midnight
  async deactivateExpiredRequirements(): Promise<void> {
    const currentDate = new Date();

    const expiredRequirements = await this.requirementRepository.find({
      where: {
        isActive: true,
        lastDateOfRegistration: LessThan(currentDate), // Find requirements where lastDateOfRegistration has passed
      },
    });

    if (expiredRequirements.length > 0) {
      for (const requirement of expiredRequirements) {
        requirement.isActive = false; // Set isActive to false
      }

      // Save all the updated requirements
      await this.requirementRepository.save(expiredRequirements);
    }
  }

  // Method to check and update the requirement status to 'closed' when necessary
  async updateRequirementStatusWhenPositionsFilled(): Promise<void> {
    // Fetch all open and active requirements
    const openRequirements = await this.requirementRepository.find({
      where: { status: 'open', isActive: true },
    });

    // Iterate over each requirement and check if the offered candidates are greater than or equal to noOfPosts
    for (const requirement of openRequirements) {
      const offeredCandidatesCount =
        await this.candidateApplicationRepository.count({
          where: {
            requirementId: requirement.id,
            status: 'offered',
            isActive: true,
          },
        });

      // If the number of offered candidates is greater than or equal to noOfPosts, close the requirement
      if (offeredCandidatesCount == Number(requirement.numberOfPosts)) {
        requirement.status = 'closed'; // Update status to 'closed'
        await this.requirementRepository.save(requirement); // Save the updated requirement
      }
    }
  }

  // Cron job to run this method every day (or as needed) to ensure requirements are properly updated
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async closeFilledRequirements(): Promise<void> {
    await this.updateRequirementStatusWhenPositionsFilled();
  }
}
