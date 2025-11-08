import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateKraDto } from './dto/create-kra.dto';
import { UpdateKraDto } from './dto/update-kra.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Kra } from './entities/kra.entity';
import { ILike, Not, Repository } from 'typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';

@Injectable()
export class KraService {
  constructor(
    @InjectRepository(Kra)
    private readonly goalRepository: Repository<Kra>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  async create(createGoalDto: CreateKraDto): Promise<Kra> {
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
    const existingKra = await this.goalRepository.findOne({
      where: {
        organization: organization,
        department: department,
        title: ILike(createGoalDto.title), // Assuming title is a unique property for Kra
        isActive: true,
      },
    });

    if (existingKra) {
      throw new ConflictException(
        `KRA with name "${createGoalDto.title}" for the selected department already exists.`,
      );
    }

    // Create the goal with the organization ID
    const goal = this.goalRepository.create({
      ...createGoalDto,
      organization: organization, // Assign the organization ID here
      department: department,
    });
    return this.goalRepository.save(goal);
  }

  async getAllKraById(organizationId: number): Promise<Kra[]> {
    return this.goalRepository.find({
      where: {
        isActive: true,
        organization: { id: organizationId }, // Filter by organizationId
      },
      relations: ['department'],
    });
  }

  async getAllKraByOrgIdAndDepartmentId(
    organizationId: number,
    departmentId: number,
  ): Promise<Kra[]> {
    return this.goalRepository.find({
      where: {
        isActive: true,
        organization: { id: organizationId }, // Filter by organizationId
        department: { id: departmentId },
      },
      relations: ['department'],
    });
  }

  async getById(id: number): Promise<Kra[]> {
    return this.goalRepository.find({
      where: {
        id,
        isActive: true,
      },
      relations: ['department'],
    });
  }

  async updateKra(id: number, updateGoalDto: UpdateKraDto): Promise<Kra> {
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
    });

    if (!department) {
      throw new NotFoundException(
        `Department with ID ${updateGoalDto.departmentId} not found`,
      );
    }

    const existingKra = await this.goalRepository.findOne({
      where: {
        department: department,
        title: ILike(updateGoalDto.title), // Assuming title is a unique property for Kra
        isActive: true,
        id: Not(id), // Exclude current record
        organization: { id: goal.organization.id },
      },
    });

    if (existingKra) {
      throw new ConflictException(
        `KRA with name "${updateGoalDto.title}" for the selected department already exists.`,
      );
    }

    Object.assign(goal, {
      ...updateGoalDto,
      department: department, // Use the department object
    });

    // Save and return the updated goal
    return this.goalRepository.save(goal);
  }

  async softDeleteKra(id: number): Promise<Kra> {
    const goal = await this.goalRepository.findOne({ where: { id } });

    if (!goal) {
      throw new NotFoundException(`Goal with ID ${id} not found.`);
    }

    goal.isActive = false; // Soft delete by setting isActive to false
    return this.goalRepository.save(goal); // Save the updated goal
  }
}
