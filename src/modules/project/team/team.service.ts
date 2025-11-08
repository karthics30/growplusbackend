import { Injectable } from '@nestjs/common';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Team } from './entities/team.entity';
import { In, Repository } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import { Routes } from 'modules/notification/entities/notification.entity';
import { NotificationService } from 'modules/notification/notification.service';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private teamRepository: Repository<Team>,
    @InjectRepository(Project)
    private projectRepository: Repository<Project>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    @InjectRepository(Designation)
    private designationRepository: Repository<Designation>,
    private readonly notificationService: NotificationService,
  ) {}

  // async createPoints(createTeamDto: CreateTeamDto): Promise<Team[]> {
  //   const { projectId, employeeIds, designationId } = createTeamDto;

  //   // Find the project
  //   const project = await this.projectRepository.findOne({
  //     where: { id: projectId },
  //   });
  //   if (!project) {
  //     throw new Error('Project not found');
  //   }

  //   // Find employees by IDs
  //   const employees = await this.employeeRepository.findByIds(employeeIds);
  //   if (employees.length !== employeeIds.length) {
  //     throw new Error('Some employees not found');
  //   }

  //   // Optionally find the designation
  //   let designation = null;
  //   if (designationId) {
  //     designation = await this.designationRepository.findOne({
  //       where: { id: designationId },
  //     });
  //     if (!designation) {
  //       throw new Error('Designation not found');
  //     }
  //   }

  //   // Find existing assignments for the project and provided employee IDs
  //   const existingAssignments = await this.teamRepository.find({
  //     where: {
  //       project: { id: projectId },
  //       employee: In(employeeIds),
  //     },
  //     relations: ['employee'], // Ensure the 'employee' relation is loaded
  //   });

  //   // Get the IDs of already assigned employees
  //   const assignedEmployeeIds = existingAssignments.map(
  //     (entry) => entry.employee.id, // This will now work as 'employee' is loaded
  //   );

  //   // Filter out employees who are already assigned to the project
  //   const newEmployees = employees.filter(
  //     (employee) => !assignedEmployeeIds.includes(employee.id),
  //   );

  //   // Employees to remove (those that are in the current assignments but not in the request)
  //   const employeesToRemove = existingAssignments.filter(
  //     (assignment) => !employeeIds.includes(assignment.employee.id),
  //   );

  //   // Remove employees who are no longer part of the request
  //   await this.teamRepository.remove(employeesToRemove);

  //   // Create Points for each new employee
  //   const pointsEntries = newEmployees.map((employee) => {
  //     const points = new Team();
  //     points.project = project;
  //     points.employee = employee;
  //     points.designation = designation || null;
  //     points.points = 0; // Default points, modify if necessary
  //     return points;
  //   });

  //   // Save the new points entries to the database
  //   const addedEntries = await this.teamRepository.save(pointsEntries);

  //   // Return the updated list of assignments (existing + newly added)
  //   return [...existingAssignments, ...addedEntries];
  // }

  async createPoints(createTeamDto: CreateTeamDto): Promise<Team[]> {
    const { projectId, employeeIds, designationId } = createTeamDto;

    // Find the project
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });
    if (!project) {
      throw new Error('Project not found');
    }

    // Find employees by IDs
    const employees = await this.employeeRepository.findByIds(employeeIds);
    if (employees.length !== employeeIds.length) {
      throw new Error('Some employees not found');
    }

    // Optionally find the designation
    let designation = null;
    if (designationId) {
      designation = await this.designationRepository.findOne({
        where: { id: designationId },
      });
      if (!designation) {
        throw new Error('Designation not found');
      }
    }

    // Find existing assignments for the project and provided employee IDs
    const existingAssignments = await this.teamRepository.find({
      where: {
        project: { id: projectId },
        employee: In(employeeIds),
      },
      relations: ['employee'], // Ensure the 'employee' relation is loaded
    });

    // Get the IDs of already assigned employees
    const assignedEmployeeIds = existingAssignments.map(
      (entry) => entry.employee.id, // This will now work as 'employee' is loaded
    );

    // Filter out employees who are already assigned to the project
    const newEmployees = employees.filter(
      (employee) => !assignedEmployeeIds.includes(employee.id),
    );

    // Employees to remove (those that are in the current assignments but not in the request)
    const employeesToRemove = existingAssignments.filter(
      (assignment) => !employeeIds.includes(assignment.employee.id),
    );

    // Remove employees who are no longer part of the request
    await this.teamRepository.remove(employeesToRemove);

    // Send notifications for removed employees
    for (const removedEmployee of employeesToRemove) {
      await this.notificationService.createNotification({
        employeeId: removedEmployee.employee.id,
        title: 'Project Update',
        content: `You have been removed from the project: ${project?.projectTitle}`,
        route: Routes.MY_PROJECT,
      });
    }

    // Create Points for each new employee
    const pointsEntries = newEmployees.map((employee) => {
      const points = new Team();
      points.project = project;
      points.employee = employee;
      points.designation = designation || null;
      points.points = 0; // Default points, modify if necessary
      return points;
    });

    // Save the new points entries to the database
    const addedEntries = await this.teamRepository.save(pointsEntries);

    // Send notifications for newly added employees
    for (const newEmployee of newEmployees) {
      await this.notificationService.createNotification({
        employeeId: newEmployee?.id,
        title: 'Project Assignment',
        content: `You have been assigned to the project: ${project?.projectTitle}`,
        route: Routes.MY_PROJECT,
      });
    }

    // Return the updated list of assignments (existing + newly added)
    return [...existingAssignments, ...addedEntries];
  }

  async getAllMembersByProject(): Promise<Team[]> {
    return await this.teamRepository.find({
      relations: ['project', 'employee', 'designation'], // Include related entities
    });
  }

  async getMembersByProjectId(projectId: number): Promise<any[]> {
    const teamMembers = await this.teamRepository.find({
      where: { project: { id: projectId } },
      relations: ['project', 'employee', 'designation'],
      select: {
        employee: {
          personalEmail: true,
          id: true,
          employeeId: true,
          firstName: true,
          department: true,
          designation: true,
          workExperience: true,
          photo: true,
        },
      },
    });

    if (!teamMembers || teamMembers.length === 0) {
      throw new Error('No team members found for this project');
    }

    return teamMembers;
  }

  async getEmployeeByProjectId(employeeId: number): Promise<any[]> {
    const teamMembers = await this.teamRepository.find({
      where: { employee: { id: employeeId } },
      relations: ['project', 'employee', 'designation'],
      select: {
        employee: {
          personalEmail: true,
          id: true,
          employeeId: true,
          firstName: true,
          department: true,
          designation: true,
          workExperience: true,
          photo: true,
        },
      },
    });

    if (!teamMembers || teamMembers.length === 0) {
      throw new Error('No Project assigned for this employee');
    }

    return teamMembers;
  }

  async removeEmployeesFromProject(removeTeamDto: {
    projectId: number;
    employeeIds: number[];
  }): Promise<string> {
    const { projectId, employeeIds } = removeTeamDto;

    // Find the project
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });
    if (!project) {
      throw new Error('Project not found');
    }

    // Find the assignments for the given project and employee IDs
    const existingAssignments = await this.teamRepository.find({
      where: {
        project: { id: projectId },
        employee: In(employeeIds),
      },
      relations: ['employee'],
    });

    if (existingAssignments.length === 0) {
      throw new Error('No matching team members found for this project');
    }

    for (const assignment of existingAssignments) {
      await this.notificationService.createNotification({
        employeeId: assignment?.employee?.id,
        title: 'Project Update',
        content: `You have been removed from the project: ${project?.projectTitle}`,
        route: Routes.MY_APPRAISAL, // Optional: Add a link for more details
      });
    }

    // Remove the team members
    await this.teamRepository.remove(existingAssignments);

    return 'Employees removed successfully from the project';
  }

  async getProjectCountByEmployee(employeeId: number): Promise<number> {
    const result = await this.teamRepository
      .createQueryBuilder('team')
      .select('COUNT(DISTINCT team.projectId)', 'projectCount') // Count distinct project IDs
      .where('team.employee = :employeeId', { employeeId }) // Match employee ID
      .getRawOne();

    if (!result || !result.projectCount) {
      throw new Error('This employee is not assigned to any projects');
    }

    return parseInt(result.projectCount, 10);
  }
}
