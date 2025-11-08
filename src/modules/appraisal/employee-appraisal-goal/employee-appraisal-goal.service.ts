import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UseInterceptors,
} from '@nestjs/common';
import { CreateEmployeeAppraisalGoalDto } from './dto/create-employee-appraisal-goal.dto';
import { UpdateEmployeeAppraisalGoalDto } from './dto/update-employee-appraisal-goal.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { EmployeeAppraisalGoal } from './entities/employee-appraisal-goal.entity';
import { getRepository, Repository } from 'typeorm';
import { UpdateEmployeeAppraisalKraDto } from './dto/update-employee-appraisal-kra.dto';
import { Kra } from '../masters/kra/entities/kra.entity';
import { Goal } from '../masters/appraisal-goals/entities/appraisal-goal.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Type } from 'class-transformer';
import * as path from 'path';
import * as fs from 'fs';
import { saveFile } from 'common/utils/fileUtils';
import { FileInterceptor } from '@nestjs/platform-express';
@Injectable()
export class EmployeeAppraisalGoalService {
  constructor(
    @InjectRepository(EmployeeAppraisalGoal)
    private readonly employeeAppraisalGoalRepository: Repository<EmployeeAppraisalGoal>,
    @InjectRepository(Kra)
    private readonly kraRepository: Repository<Kra>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}
  async create(
    createEmployeeAppraisalGoalDto: CreateEmployeeAppraisalGoalDto,
    employeeId: number,
    appraisalId: number,
    kraId: number,
    goalId: number,
    mandatory: boolean,
  ): Promise<EmployeeAppraisalGoal> {
    // Merge the DTO with additional properties (e.g., employee and appraisal IDs)
    const existingGoal = await this.employeeAppraisalGoalRepository.findOne({
      where: {
        employee: { id: employeeId },
        appraisal: { id: appraisalId },
        goal: { id: goalId },
        goalName: createEmployeeAppraisalGoalDto.goalName, // Checking for goalName
      },
    });

    if (existingGoal) {
      throw new HttpException(
        'The employee has already been assigned the goal in this appraisal.',
        HttpStatus.BAD_REQUEST,
      );
    }

    const employeeAppraisalGoal = this.employeeAppraisalGoalRepository.create({
      ...createEmployeeAppraisalGoalDto,
      employee: { id: employeeId },
      appraisal: { id: appraisalId },
      kra: { id: kraId },
      goal: { id: goalId },
      mandatory: mandatory,
    });

    // Save the entity in the database
    const savedEmployeeAppraisalGoal =
      await this.employeeAppraisalGoalRepository.save(employeeAppraisalGoal);

    return savedEmployeeAppraisalGoal;
  }

  async getGoalsByEmployeeIdAndAppraisalId(
    employeeId: number,
    appraisalId: number,
  ): Promise<any[]> {
    const goals = await this.employeeAppraisalGoalRepository.find({
      where: {
        employee: { id: employeeId },
        appraisal: { id: appraisalId },
      },
      relations: ['kra', 'appraisal', 'goal', 'employee'],
    });

    // Fetch the employee details for the provided employee ID
    const employeeDetails = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    // Transform the goals and their statusDetails
    const transformedGoals = await Promise.all(
      goals.map(async (goal) => {
        const transformedStatusDetails = await Promise.all(
          (goal.comments || []).map(async (detail) => {
            let detailEmployeeDetails = null;

            // Fetch employee details for statusDetails if employeeId exists
            if (detail.employeeId) {
              detailEmployeeDetails = await this.employeeRepository.findOne({
                where: { id: detail.employeeId },
              });
            }

            return {
              id: detail.id,
              details: detail.details,
              time: detail.time || null,
              employee: detail.employeeId
                ? {
                    id: detail.employeeId,
                    firstName: detailEmployeeDetails?.firstName || null,
                    lastName: detailEmployeeDetails?.lastName || null,
                    photo: detailEmployeeDetails?.photo || null,
                  }
                : null,
            };
          }),
        );

        return {
          id: goal.id,
          goalName: goal.goalName,
          goalId: goal.goal ? goal.goal.id : null, // Check if goal exists
          startDate: goal.startDate,
          dueDate: goal.dueDate,
          priority: goal.priority,
          description: goal.description,
          weightage: goal.weightage,
          kraWeightage: goal.kraWeightage,
          progress: goal.progress,
          isActive: goal.isActive,
          status: goal.status,
          fileName: goal.fileName,
          statusDetails: transformedStatusDetails,
          kra: goal.kra,
          appraisal: goal.appraisal,
          mandatory: goal.mandatory,
          goal: goal.goal,
        };
      }),
    );

    return transformedGoals;
  }

  async getGoalsByEmployeeId(employeeId: number): Promise<any[]> {
    // Fetch goals by employee ID with the correct relations
    const goals = await this.employeeAppraisalGoalRepository.find({
      where: {
        employee: { id: employeeId },
      },
      relations: ['kra', 'appraisal', 'goal', 'employee'], // Ensure kra and appraisal are included
    });

    // Fetch the employee details for the provided employee ID
    const employeeDetails = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });

    // Transform the goals and their statusDetails
    const transformedGoals = await Promise.all(
      goals.map(async (goal) => {
        const transformedStatusDetails = await Promise.all(
          (goal.comments || []).map(async (detail) => {
            let detailEmployeeDetails = null;

            // Fetch employee details for statusDetails if employeeId exists
            if (detail.employeeId) {
              detailEmployeeDetails = await this.employeeRepository.findOne({
                where: { id: detail.employeeId },
              });
            }

            return {
              id: detail.id,
              details: detail.details,
              time: detail.time || null,
              employee: detail.employeeId
                ? {
                    id: detail.employeeId,
                    firstName: detailEmployeeDetails?.firstName || null,
                    lastName: detailEmployeeDetails?.lastName || null,
                    photo: detailEmployeeDetails?.photo || null,
                  }
                : null,
            };
          }),
        );

        return {
          id: goal.id,
          goalName: goal.goalName,
          goalId: goal.goal,
          startDate: goal.startDate,
          dueDate: goal.dueDate,
          priority: goal.priority,
          description: goal.description,
          weightage: goal.weightage,
          kraWeightage: goal.kraWeightage,
          progress: goal.progress,
          isActive: goal.isActive,
          status: goal.status,
          fileName: goal.fileName,
          statusDetails: transformedStatusDetails,
          kra: goal.kra,
          appraisal: goal.appraisal,
          mandatory: goal.mandatory,
          employee: goal.employee,
        };
      }),
    );

    return transformedGoals;
  }

  async getGoalsByAppraisalCycleId(appraisalId: number): Promise<any[]> {
    // Fetch goals by employee ID with the correct relations
    const goals = await this.employeeAppraisalGoalRepository.find({
      where: {
        employee: { id: appraisalId },
      },
      relations: ['kra', 'appraisal', 'goal', 'employee'], // Ensure kra and appraisal are included
    });

    // Fetch the employee details for the provided employee ID
    const employeeDetails = await this.employeeRepository.findOne({
      where: { id: appraisalId },
    });

    // Transform the goals and their statusDetails
    const transformedGoals = await Promise.all(
      goals.map(async (goal) => {
        const transformedStatusDetails = await Promise.all(
          (goal.comments || []).map(async (detail) => {
            let detailEmployeeDetails = null;

            // Fetch employee details for statusDetails if employeeId exists
            if (detail.employeeId) {
              detailEmployeeDetails = await this.employeeRepository.findOne({
                where: { id: detail.employeeId },
              });
            }

            return {
              id: detail.id,
              details: detail.details,
              time: detail.time || null,
              employee: detail.employeeId
                ? {
                    id: detail.employeeId,
                    firstName: detailEmployeeDetails?.firstName || null,
                    lastName: detailEmployeeDetails?.lastName || null,
                    photo: detailEmployeeDetails?.photo || null,
                  }
                : null,
            };
          }),
        );

        return {
          id: goal.id,
          goalName: goal.goalName,
          goalId: goal.goal,
          startDate: goal.startDate,
          dueDate: goal.dueDate,
          priority: goal.priority,
          description: goal.description,
          weightage: goal.weightage,
          kraWeightage: goal.kraWeightage,
          progress: goal.progress,
          isActive: goal.isActive,
          status: goal.status,
          fileName: goal.fileName,
          statusDetails: transformedStatusDetails,
          kra: goal.kra,
          appraisal: goal.appraisal,
          mandatory: goal.mandatory,
        };
      }),
    );

    return transformedGoals;
  }

  async updateKra(
    updateEmployeeAppraisalKraDto: UpdateEmployeeAppraisalKraDto,
  ): Promise<EmployeeAppraisalGoal> {
    const { id, kraId, kraWeightage } = updateEmployeeAppraisalKraDto;

    // Find the existing Employee Appraisal Goal by ID
    const existingGoal = await this.employeeAppraisalGoalRepository.findOne({
      where: { id },
    });

    if (!existingGoal) {
      throw new Error('Employee Appraisal Goal not found');
    }

    // Fetch the Kra entity by kraId
    const kra = await this.kraRepository.findOne({
      where: { id: kraId }, // Correct way to pass the filter condition
    });

    if (!kra) {
      throw new Error('KRA not found');
    }

    // Update the KRA entity and weightage if provided
    existingGoal.kra = kra;
    if (kraWeightage !== undefined) {
      existingGoal.kraWeightage = kraWeightage;
    }

    // Save the updated entity to the database
    return await this.employeeAppraisalGoalRepository.save(existingGoal);
  }

  async updateGoalStatus(
    updateStatusDto: UpdateEmployeeAppraisalGoalDto,
    file?: Express.Multer.File,
  ) {
    const { id, status, comments, fileName, fileIdsToDelete } = updateStatusDto;

    // Find the goal by ID with error handling
    const goal = await this.employeeAppraisalGoalRepository.findOne({
      where: { id },
    });
    if (!goal) {
      throw new NotFoundException(`Goal with ID ${id} not found`);
    }

    const progressMap: Record<string, number> = {
      pending: 0,
      'In Progress': 50,
      completed: 100,
      hold: goal.progress || 0, // Maintain the current progress if on hold
    };

    // Update the goal status
    if (status) {
      goal.status = status;
      goal.progress = progressMap[status] ?? goal.progress;
    }
    if (comments && Array.isArray(comments)) {
      const updatedStatusDetails = comments
        .filter((detail) => detail.details && detail.details.trim() !== '') // Filter out comments with empty or missing details
        .map((detail, index) => ({
          id: goal.comments ? goal.comments.length + index + 1 : index + 1, // Assign id based on existing comments
          details: detail.details,
          time: detail.time || new Date().toISOString(),
          employeeId: detail.employeeId || null,
        }));

      if (updatedStatusDetails.length > 0) {
        // Update goal.comments only if there are valid status details
        goal.comments = [...(goal.comments || []), ...updatedStatusDetails];
      }
    }

    if (fileName) {
      goal.fileName = fileName;
    }

    let newStringy = JSON.stringify(fileIdsToDelete);
    newStringy = JSON.parse(JSON.parse(newStringy));

    let goalFileName;
    if (Array.isArray(newStringy) && newStringy.length > 0) {
      goal.fileName = goal.fileName
        .map((file) => {
          const deleteFile = newStringy.find(
            (deleteFile) => deleteFile.id === file.id,
          );

          if (deleteFile) {
            return null; // Mark file for removal
          } else {
            return file;
          }
        })
        .filter((file) => file !== null); // Filter out the null values
    } else {
      console.error('fileIdsToDelete is not a valid array:', fileIdsToDelete);
    }

    const updatedGoal = await this.employeeAppraisalGoalRepository.save(goal);

    return {
      message: 'Goal status updated successfully',
      updatedGoal,
    };
  }

  async calculateEmployeeGoalPercentage(
    employeeId: number,
    appraisalCycleId: number,
  ) {
    // Check if employeeId and appraisalCycleId are valid numbers
    if (isNaN(employeeId) || isNaN(appraisalCycleId)) {
      throw new BadRequestException(
        'Invalid input values for employeeId or appraisalCycleId',
      );
    }

    const goals = await this.employeeAppraisalGoalRepository.find({
      where: {
        employee: { id: employeeId },
        appraisal: { id: appraisalCycleId },
        isActive: true,
      },
    });

    if (!goals || goals.length === 0) {
      throw new NotFoundException(
        'No goals found for this employee and appraisal cycle',
      );
    }

    // Calculate the average progress
    const totalProgress = goals.reduce(
      (sum, goal) => sum + (goal.progress || 0),
      0,
    );
    const overallPercentage = totalProgress / goals.length;

    return {
      employeeId,
      appraisalCycleId,
      overallPercentage: parseFloat(overallPercentage.toFixed(2)),
    };
  }
}
