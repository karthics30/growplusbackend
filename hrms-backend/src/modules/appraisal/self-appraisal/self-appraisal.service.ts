import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SelfAppraisal } from './entities/self-appraisal.entity';
import { CreateSelfAppraisalDto } from './dto/create-self-appraisal.dto';
import { UpdateSelfAppraisalDto } from './dto/update-self-appraisal.dto';
import { Employee } from 'modules/employee/entities/employee.entity';
import { AppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/appraisal-cycle.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Goal } from '../masters/appraisal-goals/entities/appraisal-goal.entity';

@Injectable()
export class SelfAppraisalService {
  constructor(
    @InjectRepository(SelfAppraisal)
    private readonly selfAppraisalRepository: Repository<SelfAppraisal>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(AppraisalCycle)
    private readonly appraisalCycleRepository: Repository<AppraisalCycle>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Goal)
    private readonly goalRepository: Repository<Goal>,
  ) {}

  async create(createDtos: CreateSelfAppraisalDto[]): Promise<SelfAppraisal[]> {
    const selfAppraisals: SelfAppraisal[] = [];

    for (const createDto of createDtos) {
      const { employeeId, appraisalId, roleId, goalId, rating, feedback } =
        createDto;

      // Check if the self-appraisal already exists
      let selfAppraisal = await this.selfAppraisalRepository.findOne({
        where: {
          employee: { id: employeeId },
          appraisal: { id: appraisalId },
          role: { id: roleId },
          goal: { id: goalId },
        },
      });

      // If the self-appraisal already exists, update it
      if (selfAppraisal) {
        selfAppraisal.rating = rating; // Update rating
        selfAppraisal.feedback = feedback; // Update feedback

        selfAppraisals.push(
          await this.selfAppraisalRepository.save(selfAppraisal),
        ); // Save updated self-appraisal
      } else {
        // Fetch related entities based on the IDs provided in the DTO
        const employee = await this.employeeRepository.findOne({
          where: { id: employeeId },
        });

        if (!employee)
          throw new NotFoundException(
            `Employee with id ${employeeId} not found`,
          );

        const appraisal = await this.appraisalCycleRepository.findOne({
          where: { id: appraisalId },
        });
        if (!appraisal)
          throw new NotFoundException(
            `Appraisal Cycle with id ${appraisalId} not found`,
          );

        const role = await this.roleRepository.findOne({
          where: { id: roleId },
        });
        if (!role)
          throw new NotFoundException(`Role with id ${roleId} not found`);

        const goal = await this.goalRepository.findOne({
          where: { id: goalId },
        });
        if (!goal)
          throw new NotFoundException(`Goal with id ${goalId} not found`);

        // Create a new SelfAppraisal entity with the fetched entities
        selfAppraisal = this.selfAppraisalRepository.create({
          employee,
          appraisal,
          role,
          goal,
          rating,
          feedback,
        });

        // Save the new self-appraisal to the database
        selfAppraisals.push(
          await this.selfAppraisalRepository.save(selfAppraisal),
        );
      }
    }

    return selfAppraisals;
  }

  async findByEmployeeAndAppraisal(
    employeeId: number,
    appraisalId: number,
  ): Promise<SelfAppraisal[]> {
    const selfAppraisals = await this.selfAppraisalRepository.find({
      where: {
        employee: { id: employeeId },
        appraisal: { id: appraisalId },
      },
      relations: ['goal', 'role', 'employee'],
    });

    if (!selfAppraisals || selfAppraisals.length === 0) {
      return [];
    }

    return selfAppraisals;
  }

  async findByEmployeeAndAppraisalAndRoleId(
    employeeId: number,
    appraisalId: number,
    roleId: number,
  ): Promise<SelfAppraisal[]> {
    const selfAppraisals = await this.selfAppraisalRepository.find({
      where: {
        employee: { id: employeeId },
        appraisal: { id: appraisalId },
        role: { id: roleId },
      },
      relations: ['goal', 'role', 'employee'],
    });

    if (!selfAppraisals || selfAppraisals.length === 0) {
      return [];
    }

    return selfAppraisals;
  }

  async findAll(): Promise<SelfAppraisal[]> {
    return this.selfAppraisalRepository.find({
      relations: ['employee', 'appraisal', 'role'],
    });
  }

  async findOne(id: number): Promise<SelfAppraisal> {
    return this.selfAppraisalRepository.findOne({
      where: { id },
      relations: ['employee', 'appraisal', 'role'],
    });
  }

  async update(
    id: number,
    updateDto: UpdateSelfAppraisalDto,
  ): Promise<SelfAppraisal> {
    await this.selfAppraisalRepository.update(id, updateDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.selfAppraisalRepository.delete(id);
  }
}
