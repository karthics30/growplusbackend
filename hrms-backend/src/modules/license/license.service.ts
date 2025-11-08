import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { License } from './entities/license.entity';
import { ILike, Repository } from 'typeorm';
import { Module } from 'modules/RBAC/menu-creator/entities/module.entity';
import { LicenseModule } from './entities/licenseModule.entity';

@Injectable()
export class LicenseService {
  constructor(
    @InjectRepository(License)
    private readonly licenseRepo: Repository<License>,

    @InjectRepository(LicenseModule)
    private readonly licenseModuleRepo: Repository<LicenseModule>,

    @InjectRepository(Module)
    private readonly moduleRepo: Repository<Module>,
  ) {}

  async create(dto: CreateLicenseDto): Promise<License> {
    const existingLicense = await this.licenseRepo.findOne({
      where: { name: ILike(dto.name), isActive: true },
    });

    if (existingLicense) {
      // Throw a custom HTTP exception with a detailed message
      throw new HttpException(
        `License with name '${dto.name}' already exists.`,
        HttpStatus.BAD_REQUEST, // You can use any status code appropriate, like 400 for bad request
      );
    }

    const license = this.licenseRepo.create({
      name: dto.name,
      period: dto.period,
      numberOfEmployees: dto.numberOfEmployees,
      rate: dto.rate,
    });

    const savedLicense = await this.licenseRepo.save(license);

    const licenseModules = dto.moduleIds.map((moduleId) =>
      this.licenseModuleRepo.create({
        licenseId: savedLicense.id,
        moduleId,
      }),
    );

    await this.licenseModuleRepo.save(licenseModules);

    return this.findById(savedLicense.id); // Return with relations
  }

  async update(dto: UpdateLicenseDto): Promise<License> {
    const existingLicense = await this.licenseRepo.findOne({
      where: { id: dto.id },
    });

    if (!existingLicense) {
      throw new NotFoundException('License not found');
    }

    // Check if the name is being changed and if a license with the new name already exists
    if (existingLicense.name !== dto.name) {
      const nameExists = await this.licenseRepo.findOne({
        where: { name: ILike(dto.name), isActive: true },
      });

      if (nameExists) {
        // Throw a custom HTTP exception with a detailed message
        throw new HttpException(
          `License with name '${dto.name}' already exists.`,
          HttpStatus.BAD_REQUEST, // You can use any status code appropriate, like 400 for bad request
        );
      }
    }

    // Update basic fields
    existingLicense.name = dto.name;
    existingLicense.period = dto.period;
    existingLicense.rate = dto.rate;
    existingLicense.numberOfEmployees = dto.numberOfEmployees;
    existingLicense.isActive = dto.isActive;

    await this.licenseRepo.save(existingLicense);

    // Remove old mappings
    await this.licenseModuleRepo.delete({ licenseId: dto.id });

    // Create new mappings
    const newMappings = dto.moduleIds.map((moduleId) =>
      this.licenseModuleRepo.create({ licenseId: dto.id, moduleId }),
    );
    await this.licenseModuleRepo.save(newMappings);

    return this.findById(dto.id); // Return with updated relations
  }

  async findAll(): Promise<License[]> {
    return await this.licenseRepo.find({
      where: { isActive: true },
      // relations: ['moduleMappings', 'moduleMappings.module'],
    });
  }

  async findById(id: number): Promise<License> {
    const license = await this.licenseRepo.findOne({
      where: { id },
      relations: ['moduleMappings', 'moduleMappings.module'],
    });

    if (!license) {
      throw new NotFoundException(`License with ID ${id} not found`);
    }

    return license;
  }

  async getLicensedModuleIds(licenseId: number): Promise<number[]> {
    const licensedModules = await this.licenseModuleRepo.find({
      where: { licenseId },
    });
    return licensedModules.map((item) => item.moduleId);
  }

  async softDelete(id: number): Promise<{ message: string }> {
    const license = await this.licenseRepo.findOne({ where: { id } });

    if (!license) {
      throw new NotFoundException(`License with ID ${id} not found`);
    }

    license.isActive = false;
    await this.licenseRepo.save(license);

    return { message: `License with ID ${id} has been deactivated` };
  }
}
