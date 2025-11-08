import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity';
import { ILike, LessThanOrEqual, Not, Repository } from 'typeorm';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { License } from 'modules/license/entities/license.entity';
import { addDays } from 'date-fns';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EmailService } from 'email/email.service';

@Injectable()
export class OrganizationService {
  private readonly logger = new Logger(OrganizationService.name);
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(License)
    private licenseRepository: Repository<License>,
    private readonly emailService: EmailService,
  ) {}

  // @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  // async handleLicenseExpiryChecks() {
  //   const today = new Date();
  //   const fiveDaysFromNow = new Date(today);
  //   fiveDaysFromNow.setDate(today.getDate() + 5);

  //   // 1. Expire organizations whose license is over
  //   const expiredOrgs = await this.organizationRepository.find({
  //     where: {
  //       licenseExpiryDate: LessThanOrEqual(today),
  //       licenseExpired: false,
  //     },
  //   });

  //   for (const org of expiredOrgs) {
  //     if (!org.licenseExpired) {
  //       org.licenseExpired = true;
  //       await this.organizationRepository.save(org);

  //       // Send license expired email
  //       await this.emailService.sendLicenseExpireEmail(org.email, org.name);

  //       this.logger.warn(
  //         `Organization ${org.name} license has expired and email sent.`,
  //       );
  //     }
  //   }

  //   // 2. Email organizations whose license expires in exactly 5 days
  //   const expiringOrgs = await this.organizationRepository.find({
  //     where: {
  //       licenseExpiryDate: LessThanOrEqual(fiveDaysFromNow),
  //       licenseExpired: false,
  //     },
  //   });

  //   for (const org of expiringOrgs) {
  //     await this.emailService.sendLicenseExpireReminderEmail(
  //       org.email,
  //       org.name,
  //       org.licenseExpiryDate,
  //     );
  //     this.logger.log(`Sent license expiry reminder to ${org.name}`);
  //   }
  // }

  async create(createOrganizationDto: CreateOrganizationDto) {
    try {
      // Check for duplicate name
      const existingName = await this.organizationRepository.findOne({
        where: { name: ILike(createOrganizationDto.name), isActive: true },
      });

      if (existingName) {
        throw new BadRequestException(
          `Organization with name ${createOrganizationDto.name} already exists`,
        );
      }

      // Check for duplicate email
      const existingEmail = await this.organizationRepository.findOne({
        where: { email: createOrganizationDto.email, isActive: true },
      });

      if (existingEmail) {
        throw new BadRequestException(
          `Organization with email ${createOrganizationDto.email} already exists`,
        );
      }

      // Check for duplicate phone number
      const existingPhoneNumber = await this.organizationRepository.findOne({
        where: {
          phoneNumber: createOrganizationDto.phoneNumber,
          isActive: true,
        },
      });

      if (existingPhoneNumber) {
        throw new BadRequestException(
          `Organization with phone number ${createOrganizationDto.phoneNumber} already exists`,
        );
      }

      // Check for duplicate landline number
      const existingLandLineNumber = await this.organizationRepository.findOne({
        where: {
          landLineNumber: createOrganizationDto.landLineNumber,
          isActive: true,
        },
      });

      if (existingLandLineNumber) {
        throw new BadRequestException(
          `Organization with landline number ${createOrganizationDto.landLineNumber} already exists`,
        );
      }

      // Fetch the license entity
      // const license = await this.licenseRepository.findOne({
      //   where: { id: createOrganizationDto?.licenseId },
      // });
      // if (!license) {
      //   throw new BadRequestException(
      //     `License with ID ${createOrganizationDto?.licenseId} not found`,
      //   );
      // }

      // After fetching the license...
      // const licenseStartDate = new Date();
      // const licenseExpiryDate = addDays(licenseStartDate, license.period);
      // const numberOfEmployees = license?.numberOfEmployees;

      // Proceed to create the organization if all checks pass
      const organizationData = this.organizationRepository.create({
        ...createOrganizationDto,
        // license,
        // licenseStartDate,
        // licenseExpiryDate,
        // numberOfEmployees,
      });
      return await this.organizationRepository.save(organizationData);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  async update(updateOrganizationDto: UpdateOrganizationDto) {
    const { id, email, ...updateData } = updateOrganizationDto;

    // Check if the organization exists
    const organization = await this.organizationRepository.findOne({
      where: { id },
    });

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    const existingName = await this.organizationRepository.findOne({
      where: {
        name: ILike(updateOrganizationDto.name),
        isActive: true,
        id: Not(updateOrganizationDto.id),
      },
    });

    if (existingName) {
      throw new BadRequestException(
        `Organization with name ${updateOrganizationDto.name} already exists`,
      );
    }

    // Check for duplicate email (exclude the current organization ID)
    if (email) {
      const duplicateEmailOrganization =
        await this.organizationRepository.findOne({
          where: { email, id: id ? undefined : id },
        });

      if (duplicateEmailOrganization && duplicateEmailOrganization.id !== id) {
        throw new BadRequestException(
          `Organization with email ${email} already exists`,
        );
      }
    }

    if (email) {
      organization.email = email;
    }

    // If licenseId is provided, validate and assign license
    // if (updateData?.licenseId) {
    //   const license = await this.licenseRepository.findOne({
    //     where: { id: updateData?.licenseId },
    //   });
    //   if (!license) {
    //     throw new BadRequestException(
    //       `License with ID ${updateData?.licenseId} not found`,
    //     );
    //   }
    //   organization.license = license;
    // }

    Object.assign(organization, updateData);
    return this.organizationRepository.save(organization);
  }

  findAll() {
    return this.organizationRepository.find({});
  }

  async findOne(id: number): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { id, isActive: true }, // Ensure the organization is active
      // relations: ['license'],
    });

    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${id} not found or is inactive`,
      );
    }

    return organization;
  }

  async remove(id: number) {
    const result = await this.organizationRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    return { message: `Organization with ID ${id} deleted successfully` };
  }

  async deactivateOrganization(id: number): Promise<Organization> {
    const organization = await this.organizationRepository.findOneBy({ id });

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    organization.isActive = false; // Set isActive to false to "deactivate"
    return this.organizationRepository.save(organization); // Save the updated entity
  }
  async findActiveOrganizations(): Promise<Organization[]> {
    return this.organizationRepository.find({
      where: {
        isActive: true, // Filter to get only active organizations
      },
    });
  }

  async bulkUpload(createOrganizationDtos: CreateOrganizationDto[]) {
    const organizationsToSave = this.organizationRepository.create(
      createOrganizationDtos,
    );
    try {
      return await this.organizationRepository.save(organizationsToSave);
    } catch (error) {
      throw new BadRequestException('Failed to upload organizations: ' + error);
    }
  }
}
