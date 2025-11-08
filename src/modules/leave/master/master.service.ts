import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Not, Repository } from 'typeorm';
import { Master } from './entities/master.entity'; // Import your Master entity
import { CreateMasterDTO } from './dto/create-master.dto'; // Import your MasterDTO
import { UpdateMasterDTO } from './dto/update-master.dto'; // Import your UpdateMasterDTO
import { Organization } from 'modules/organization/entities/organization.entity';

@Injectable()
export class MasterService {
  constructor(
    @InjectRepository(Master)
    private readonly masterRepository: Repository<Master>,
    @InjectRepository(Organization)
    private readonly organization: Repository<Organization>,
  ) {}

  async createMaster(createMasterDTO: CreateMasterDTO): Promise<Master> {
    const { name, organizationId } = createMasterDTO;

    // Check if organization exists
    const organization = await this.organization.findOne({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check for duplicate name (case-insensitive) within the same organization
    const existingMaster = await this.masterRepository
      .createQueryBuilder('master')
      .where('LOWER(master.name) = LOWER(:name)', { name })
      .andWhere('master.organizationId = :orgId', { orgId: organizationId })
      .andWhere('master.isActive = :isActive', {
        isActive: true,
      })
      .getOne();

    if (existingMaster) {
      throw new BadRequestException(
        `Leave Type with the name "${name}" already exists. Please try giving a different name.`,
      );
    }

    // Create the Master entity
    const master = this.masterRepository.create({
      ...createMasterDTO,
      organizationId: organization, // pass the full org entity if your relation is ManyToOne
    });

    return await this.masterRepository.save(master);
  }

  async findAll(): Promise<Master[]> {
    return this.masterRepository.find({ where: { isActive: true } });
  }

  async findOne(id: number): Promise<Master> {
    const master = await this.masterRepository.findOne({
      where: { id, isActive: true },
    });
    if (!master) {
      throw new NotFoundException(`Leave type with ID ${id} not found`);
    }
    return master;
  } 

  async findByOrg(orgId: number): Promise<Master[]> {
    const masterByOrg = await this.masterRepository.find({
      where: { organizationId: { id: orgId }, isActive: true },
    });
    if (!masterByOrg) {
      throw new NotFoundException(`Leave type with ID ${orgId} not found`);
    }
    return masterByOrg;
  }

  async updateMaster(updateMasterDto: UpdateMasterDTO): Promise<Master> {
    const { id, name, ...updateData } = updateMasterDto;

    const master = await this.masterRepository.findOne({
      where: {
        id,
        isActive: true,
      },
      relations: ['organizationId'],
    });

    if (!master) {
      throw new NotFoundException(`Master with ID ${id} not found`);
    }

    // Check for duplicate name (case-insensitive), excluding current record
    if (name) {
      const existingMaster = await this.masterRepository.findOne({
        where: {
          name: ILike(name), // case-insensitive
          id: Not(id), // exclude current record
          organizationId: master?.organizationId, // optional: include if you want to scope by org
          isActive: true,
        },
      });

      if (existingMaster) {
        throw new BadRequestException(
          `Leave Type with the name "${name}" already exists. Please try giving a different name.`,
        );
      }

      master.name = name;
    }

    // Assign other values (except name which is already handled)
    Object.assign(master, updateData);

    return await this.masterRepository.save(master);
  }

  async softRemove(id: number): Promise<void> {
    const master = await this.masterRepository.findOneBy({ id });
    if (!master) {
      throw new NotFoundException(`Leave type with ID ${id} not found`);
    }

    // Set isActive to false for soft delete
    master.isActive = false;
    await this.masterRepository.save(master);
  }

  async leaveType(): Promise<Master[]> {
    return this.masterRepository.find({
      where: { isActive: true },
      select: ['name', 'id'], // Include 'id' if you need it for front-end reference
    });
  }

  async leaveCount(id: number): Promise<Master[]> {
    return this.masterRepository.find({
      where: { isActive: true, id },
      select: ['leaveCount'], // Include 'id' if you need it for front-end reference
    });
  }
}
