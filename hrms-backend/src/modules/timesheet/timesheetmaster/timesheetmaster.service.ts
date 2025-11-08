import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTimeSheetDto } from './dto/create-timesheetmaster.dto';
import { TimeSheetMaster } from './entities/timesheetmaster.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Not, Repository } from 'typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';
import { UpdateTimeSheetDto } from './dto/update-timesheetmaster.dto';

@Injectable()
export class TimesheetmasterService {
  constructor(
    @InjectRepository(TimeSheetMaster)
    private readonly timeSheetMaster: Repository<TimeSheetMaster>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  async create(
    createTimeSheetDto: CreateTimeSheetDto,
  ): Promise<TimeSheetMaster> {
    const { name, description, orgId } = createTimeSheetDto;

    // Check if the organization exists
    const organization = await this.organizationRepository.findOne({
      where: { id: orgId },
    });
    if (!organization) {
      throw new NotFoundException(`Organization with ID ${orgId} not found`);
    }

    // Check for unique name (case-insensitive) within the same organization
    const existingTimeSheet = await this.timeSheetMaster.findOne({
      where: {
        name: ILike(name), // case-insensitive comparison
        organizationId: { id: orgId },
        isActive: true,
      },
    });

    if (existingTimeSheet) {
      throw new BadRequestException(
        `Work type with the name "${name}" already exists. Please try giving a different name.`,
      );
    }

    // Create the new timesheet
    const newTimeSheet = this.timeSheetMaster.create({
      name,
      description,
      organizationId: organization, // association with organization
    });

    return await this.timeSheetMaster.save(newTimeSheet);
  }

  async findTimeSheetMaster(): Promise<any[]> {
    const timeSheetMasters = await this.timeSheetMaster.find({
      where: { isActive: true },
      relations: ['organizationId'], // Fetch the related organization
    });

    // Transform to include only organizationId
    return timeSheetMasters.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      isActive: item.isActive,
      createdAt: item.createdAt,
      updatedAte: item.updatedAte,
      organizationId: item.organizationId?.id, // Extract organization ID
    }));
  }

  async findOneById(id: number): Promise<TimeSheetMaster> {
    const timeSheet = await this.timeSheetMaster.findOne({ where: { id } });
    if (!timeSheet) {
      throw new NotFoundException(`Timesheet with ID ${id} not found`);
    }
    return timeSheet;
  }

  async update(
    updateTimeSheetDto: UpdateTimeSheetDto,
  ): Promise<TimeSheetMaster> {
    const { id, name, description, isActive } = updateTimeSheetDto;

    // Find the timesheet by ID
    const timeSheet = await this.timeSheetMaster.findOne({
      where: { id, isActive: true },
      relations: ['organizationId'],
    });

    if (!timeSheet) {
      throw new NotFoundException(`Timesheet with ID ${id} not found`);
    }

    // Check for unique name (case-insensitive) within the same organization, excluding current ID
    if (name) {
      const existingTimeSheet = await this.timeSheetMaster.findOne({
        where: {
          name: ILike(name), // case-insensitive match
          id: Not(id), // exclude current record
          organizationId: timeSheet.organizationId, // scope to the same organization
          isActive: true,
        },
      });

      if (existingTimeSheet) {
        throw new BadRequestException(
          `Work type with the name "${name}" already exists. Please try giving a different name.`,
        );
      }

      timeSheet.name = name;
    }

    // Update optional fields
    if (description) timeSheet.description = description;
    if (isActive !== undefined) timeSheet.isActive = isActive;

    return await this.timeSheetMaster.save(timeSheet);
  }

  async findAll(): Promise<TimeSheetMaster[]> {
    return await this.timeSheetMaster.find({
      where: { isActive: true },
      relations: ['organizationId'], // Including related organization info
    });
  }

  async softDelete(id: number): Promise<void> {
    const timesheet = await this.timeSheetMaster.findOne({
      where: { id, isActive: true },
    });

    if (!timesheet) {
      throw new NotFoundException(`Timesheet with ID ${id} not found`);
    }
    timesheet.isActive = false;
    await this.timeSheetMaster.save(timesheet);
  }

  async findAllWorkTypesByOrgId(orgId: number): Promise<TimeSheetMaster[]> {
    // Check if the organization exists
    const organization = await this.organizationRepository.findOne({
      where: { id: orgId },
    });
    if (!organization) {
      throw new NotFoundException(`Organization with ID ${orgId} not found`);
    }

    // Fetch timesheet entries filtered by orgId
    const workTypes = await this.timeSheetMaster.find({
      where: { organizationId: { id: orgId }, isActive: true },
      relations: ['organizationId'], // Include related organization details if needed
    });

    return workTypes;
  }
}
