import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Inventory } from './entities/inventory.entity';
import { Repository } from 'typeorm';
import { AssetType } from 'modules/asset/entities/asset-type.entity';
import { format } from 'path';
import { Organization } from 'modules/organization/entities/organization.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    @InjectRepository(AssetType) // Inject AssetType repository
    private assetTypeRepository: Repository<AssetType>,
    @InjectRepository(Organization) // Inject AssetType repository
    private organization: Repository<Organization>,
  ) {}

  async create(createInventoryDto: CreateInventoryDto) {
    const { assetTypeId, organizationId, ...inventoryData } =
      createInventoryDto;

    // Check if the AssetType exists using the correct syntax
    const assetType = await this.assetTypeRepository.findOne({
      where: { id: assetTypeId }, // Correctly specify the condition
    });

    const organization = await this.organization.findOne({
      where: { id: organizationId },
    });

    if (!assetType) {
      throw new BadRequestException(
        `AssetType with ID ${assetTypeId} does not exist.`,
      );
    }

    if (!organization) {
      throw new BadRequestException(
        `organization with ID ${organization} does not exist.`,
      );
    }

    try {
      const inventory = this.inventoryRepository.create({
        ...inventoryData,
        asset: assetType,
        organizationId: organization,
      });
      return await this.inventoryRepository.save(inventory);
    } catch (error) {
      throw new BadRequestException('Failed to create Inventory: ' + error);
    }
  }

  async update(updateInventoryDto: UpdateInventoryDto) {
    const { id, ...updatedData } = updateInventoryDto;
    const inventory = await this.inventoryRepository.findOne({
      where: { id },
    });

    if (!inventory) {
      throw new NotFoundException(`Inventory with ID ${id} not found`);
    }

    Object.assign(inventory, updatedData);
    return this.inventoryRepository.save(inventory);
  }

  async findOne(id: number): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOne({
      where: { id, isActive: true }, // Ensure the inventory is active
      relations: ['asset'], // Include the assetType relation
    });

    if (!inventory) {
      throw new NotFoundException(
        `Inventory with ID ${id} not found or is inactive`,
      );
    }

    return inventory;
  }

  async findOneByOrg(organizationId: number): Promise<Inventory[]> {
    const inventory = await this.inventoryRepository.find({
      where: { organizationId: { id: organizationId }, isActive: true }, // Ensure the inventory is active
    });

    if (!inventory) {
      throw new NotFoundException(
        `Inventory with ID ${organizationId} not found or is inactive`,
      );
    }

    return inventory;
  }

  async deactivateInventory(id: number): Promise<Inventory> {
    const inventory = await this.inventoryRepository.findOneBy({ id });

    if (!inventory) {
      throw new NotFoundException(`Inventory with ID ${id} not found`);
    }

    inventory.isActive = false; // Set isActive to false to "deactivate"
    return this.inventoryRepository.save(inventory); // Save the updated entity
  }

  async findActiveInventories(): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      where: {
        isActive: true, // Filter to get only active inventories
      },
      relations: ['asset'], // Include the assetType relation
    });
  }
}
