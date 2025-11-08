import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Project } from './entities/project.entity';
import { ILike, Not, Repository } from 'typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Employee } from 'modules/employee/entities/employee.entity';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly project: Repository<Project>,
    @InjectRepository(Organization)
    private readonly organization: Repository<Organization>,
    @InjectRepository(Employee)
    private readonly employee: Repository<Employee>,
  ) {}

  async create(createProjectDto: CreateProjectDto): Promise<Project> {
    try {
      const { projectTitle, organizationId, projectManagerId } =
        createProjectDto;

      // Check for duplicate name (case-insensitive) within the same organization
      const existingProject = await this.project.findOne({
        where: {
          projectTitle: ILike(projectTitle),
          organizationId: { id: organizationId },
          isActive: true,
        },
      });

      if (existingProject) {
        throw new BadRequestException(
          `Project with the name "${projectTitle}" already exists. Please choose a different name.`,
        );
      }

      // Validate project manager (employee)
      const employee = await this.employee.findOne({
        where: { id: projectManagerId },
      });
      if (!employee) {
        throw new BadRequestException('Employee (Project Manager) not found.');
      }

      // Validate organization
      const organization = await this.organization.findOne({
        where: { id: organizationId },
      });
      if (!organization) {
        throw new BadRequestException('Organization not found.');
      }

      // Create and save the project
      const projectData = this.project.create({
        ...createProjectDto,
        projectManagerId: employee,
        organizationId: organization,
      });

      return await this.project.save(projectData);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async findProjects(): Promise<Project[]> {
    return await this.project.find({
      where: {
        isActive: true,
      },
      relations: ['projectManagerId', 'organizationId'],
    });
  }

  async findProjectsByOrgId(orgId: number): Promise<Project[]> {
    return await this.project.find({
      where: {
        isActive: true,
        organizationId: { id: orgId }, // assuming organizationId is a relation
      },
      relations: ['projectManagerId', 'organizationId'],
    });
  }

  async findWantedProjects(): Promise<Project[]> {
    return await this.project.find({
      where: {
        isActive: true,
      },
      relations: ['projectManagerId', 'organizationId'],
      select: {
        id: true,
        projectTitle: true,
        startDate: true,
        endDate: true,
        projectManagerId: {
          id: true,
          firstName: true,
          lastName: true,
          personalEmail: true,
        },
        organizationId: {
          id: true,
          name: true,
        },
      },
    });
  }

  async findOneProject(id: number): Promise<Project> {
    const project = await this.project.findOne({
      where: { id, isActive: true },
      relations: ['projectManagerId', 'organizationId'],
    });

    if (!project) {
      throw new NotFoundException(
        `Project with ID ${id} not found or is inactive`,
      );
    }
    return project;
  }

  async deactivateProject(id: number): Promise<Project> {
    const projectData = await this.project.findOne({
      where: { id, isActive: true },
    });
    if (!projectData) {
      throw new NotFoundException(
        `Project with ID ${id} not found or is inactive`,
      );
    }
    projectData.isActive = false;
    return this.project.save(projectData);
  }

  async updateProject(updateProjectDto: UpdateProjectDto) {
    const { id, ...updateProject } = updateProjectDto;

    const projectById = await this.project.findOne({
      where: {
        id,
        isActive: true,
      },
      relations: ['organizationId'],
    });

    if (!projectById) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    const existingProject = await this.project.findOne({
      where: {
        projectTitle: ILike(updateProject?.projectTitle),
        id: Not(id), // Exclude current record
        organizationId: projectById.organizationId,
        isActive: true,
      },
    });

    if (existingProject) {
      throw new BadRequestException(
        `Project with the name "${updateProject?.projectTitle}" already exists. Please choose a different name.`,
      );
    }

    const project = await this.project.findOne({
      where: { id, isActive: true },
    });
    if (!project) {
      throw new NotFoundException(
        `Project with ID ${id} not found or is inactive`,
      );
    }
    Object.assign(project, updateProject);

    return this.project.save(project);
  }
}
