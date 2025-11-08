import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateAppraisalGoalDto } from './dto/create-appraisal-goal.dto';
import { UpdateAppraisalGoalDto } from './dto/update-appraisal-goal.dto';
import { Goal } from './entities/appraisal-goal.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Not, Repository } from 'typeorm';
import { Employee } from 'modules/employee/entities/employee.entity';
import { AppraisalCycle } from '../appraisal-cycle/entities/appraisal-cycle.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';

@Injectable()
export class AppraisalGoalsService {
  constructor(
    @InjectRepository(Goal)
    private readonly goalRepository: Repository<Goal>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(Designation)
    private designationRepository: Repository<Designation>,
  ) {}

  async create(createGoalDto: CreateAppraisalGoalDto): Promise<Goal> {
    // Check if the organization exists
    const organization = await this.organizationRepository.findOne({
      where: { id: createGoalDto.organizationId },
    });
    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${createGoalDto.organizationId} not found`,
      );
    }

    // Check if the department exists
    const department = await this.departmentRepository.findOne({
      where: { id: createGoalDto.departmentId },
    });
    if (!department) {
      throw new NotFoundException(
        `Department with ID ${createGoalDto.departmentId} not found`,
      );
    }

    // Check if the designation exists
    const designation = await this.designationRepository.findOne({
      where: { id: createGoalDto.designationId },
    });
    if (!designation) {
      throw new NotFoundException(
        `Designation with ID ${createGoalDto.designationId} not found`,
      );
    }

    // Check for duplicate goal
    const existingGoal = await this.goalRepository.findOne({
      where: {
        organization: organization,
        department: department,
        designation: designation,
        title: ILike(createGoalDto.title), // Assuming goalName is a unique property
        isActive: true,
      },
    });

    if (existingGoal) {
      throw new ConflictException(
        `Goal with name "${createGoalDto.title}" for the selected department and designation already exists.`,
      );
    }

    // Create the goal with the organization ID
    const goal = this.goalRepository.create({
      ...createGoalDto,
      organization: organization, // Assign the organization ID here
      department: department,
      designation: designation,
    });
    return this.goalRepository.save(goal);
  }

  async getAllGoalsById(organizationId: number): Promise<Goal[]> {
    return this.goalRepository.find({
      where: {
        isActive: true,
        organization: { id: organizationId }, // Filter by organizationId
      },
      relations: ['department', 'designation'],
    });
  }

  async getAllGoalsByOrgIdAndDepartmentId(
    organizationId: number,
    departmentId: number,
  ): Promise<Goal[]> {
    return this.goalRepository.find({
      where: {
        isActive: true,
        organization: { id: organizationId }, // Filter by organizationId
        department: { id: departmentId },
      },
      relations: ['department', 'designation'],
    });
  }

  async getAllGoalsByOrgIdAndDesignationId(
    organizationId: number,
    designationId: number,
  ): Promise<Goal[]> {
    return this.goalRepository.find({
      where: {
        isActive: true,
        organization: { id: organizationId }, // Filter by organizationId
        department: { id: designationId },
      },
      relations: ['designation'],
    });
  }

  async getById(id: number): Promise<Goal[]> {
    return this.goalRepository.find({
      where: {
        id,
        isActive: true,
      },
      relations: ['department', 'designation'],
    });
  }

  async updateGoal(
    id: number,
    updateGoalDto: UpdateAppraisalGoalDto,
  ): Promise<Goal> {
    // Validate that updateGoalDto is defined and has the departmentId
    if (!updateGoalDto || !updateGoalDto.departmentId) {
      throw new BadRequestException('departmentId is required.');
    }

    // Fetch the goal by id
    const goal = await this.goalRepository.findOne({
      where: { id, isActive: true },
      relations: ['organization'],
    });

    if (!goal) {
      throw new NotFoundException(`Goal with ID ${id} not found.`);
    }

    // Check if the department exists
    const department = await this.departmentRepository.findOne({
      where: { id: updateGoalDto.departmentId, isActive: true },
      relations: ['organizationId'],
    });

    if (!department) {
      throw new NotFoundException(
        `Department with ID ${updateGoalDto.departmentId} not found`,
      );
    }

    const designation = await this.designationRepository.findOne({
      where: { id: updateGoalDto.designationId, isActive: true },
      relations: ['organizationId'],
    });

    if (!designation) {
      throw new NotFoundException(
        `designation with ID ${updateGoalDto.designationId} not found`,
      );
    }

    // Check for duplicate goal
    const existingGoal = await this.goalRepository.findOne({
      where: {
        department: department,
        designation: designation,
        title: ILike(updateGoalDto.title), // Assuming goalName is a unique property
        isActive: true,
        id: Not(id),
        organization: { id: goal.organization.id },
      },
    });

    if (existingGoal) {
      throw new ConflictException(
        `Goal with name "${updateGoalDto.title}" for the selected department and designation already exists.`,
      );
    }

    Object.assign(goal, {
      ...updateGoalDto,
      department: department, // Use the department object
      designation: designation,
    });

    // Save and return the updated goal
    return this.goalRepository.save(goal);
  }

  async softDeleteGoal(id: number): Promise<Goal> {
    const goal = await this.goalRepository.findOne({ where: { id } });

    if (!goal) {
      throw new NotFoundException(`Goal with ID ${id} not found.`);
    }

    goal.isActive = false; // Soft delete by setting isActive to false
    return this.goalRepository.save(goal); // Save the updated goal
  }
}
