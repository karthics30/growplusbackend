import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateAssetDto } from './dto/create-asset.dto';
import { CreateAssetTypeDto } from './dto/create-asset-type.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { AssetType } from './entities/asset-type.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, IsNull, Not, Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { UpdateAssetTypeDto } from './dto/update-asset-type.dto';
import { Organization } from 'modules/organization/entities/organization.entity';
import { NotificationService } from 'modules/notification/notification.service';
import { Routes } from 'modules/notification/entities/notification.entity';
import { Employee } from 'modules/employee/entities/employee.entity';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(AssetType)
    private readonly assetTypeRepository: Repository<AssetType>,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
    @InjectRepository(Organization)
    private readonly organization: Repository<Organization>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    private readonly notificationService: NotificationService,
  ) {}

  async getAssetByEmpId(empId: string): Promise<Asset[]> {
    return await this.assetRepository.find({
      where: { employeeId: empId },
    });
  }

  async findAssetByOrgId(orgId: number): Promise<Asset[]> {
    return await this.assetRepository.find({
      where: { organizationId: { id: orgId }, isActive: true },
    });
  }

  async findAssetTypeByOrgId(orgId: number): Promise<AssetType[]> {
    return await this.assetTypeRepository.find({
      where: { organizationId: { id: orgId }, isActive: true },
    });
  }

  async create(createAssetDto: CreateAssetDto): Promise<Asset> {
    try {
      // Check if the organization exists
      const organization = await this.organization.findOne({
        where: { id: createAssetDto.organizationId },
      });

      if (!organization) {
        throw new BadRequestException('Organization not found');
      }

      // Check if the employee exists
      const employee = await this.employeeRepository.findOne({
        where: { id: createAssetDto.empId },
      });

      if (!employee) {
        throw new BadRequestException('Employee not found');
      }

      // Check if the asset has already been assigned
      const existingAsset = await this.assetRepository.findOne({
        where: {
          assetName: createAssetDto.assetName,
          assetType: createAssetDto.assetType,
          employeeId: createAssetDto?.employeeId,
        },
      });

      if (existingAsset) {
        throw new BadRequestException(
          `Asset ${createAssetDto.assetName} (${createAssetDto.assetType}) is already assigned to employee ID ${createAssetDto?.employeeId}.`,
        );
      }

      // Create and assign the asset
      const assetData = this.assetRepository.create({
        ...createAssetDto,
        organizationId: organization,
        empId: employee,
      });

      const savedAsset = await this.assetRepository.save(assetData);

      // Send notification to the employee
      const notificationData = {
        employeeId: savedAsset.empId?.id,
        title: `Asset Assigned`,
        content: `Asset ${savedAsset.assetName} ${savedAsset.assetType} has been assigned to you.`,
        route: Routes.MY_ASSET,
      };

      await this.notificationService.createNotification(notificationData);

      return savedAsset;
    } catch (error) {
      // If the error is an instance of HttpException, rethrow it
      if (error instanceof HttpException) {
        throw error;
      }

      // Otherwise, throw a generic internal server error
      throw new InternalServerErrorException(`Error creating asset: ${error}`);
    }
  }

  async createAssetType(
    createAssetTypeDTO: CreateAssetTypeDto,
  ): Promise<AssetType> {
    try {
      // Fetch the organization entity using the organizationId
      const organization = await this.organization.findOne({
        where: { id: createAssetTypeDTO.organizationId }, // Find organization by ID
      });

      if (!organization) {
        throw new Error('Organization not found');
      }

      // Check if an asset type with the same name already exists (case-insensitive)
      const existingAssetType = await this.assetTypeRepository.findOne({
        where: {
          assetName: ILike(createAssetTypeDTO?.assetName),
          organizationId: { id: createAssetTypeDTO?.organizationId },
          isActive: true,
        },
      });

      if (existingAssetType) {
        throw new BadRequestException(
          `Asset type with the name "${createAssetTypeDTO?.assetName}" already exists. Please try giving a different name.`,
        );
      }

      // Create the AssetType entity and assign the full organization entity
      const assetType = this.assetTypeRepository.create({
        ...createAssetTypeDTO,
        organizationId: organization, // Assign the entire organization entity, not just the ID
      });

      // Save the AssetType entity
      return await this.assetTypeRepository.save(assetType);
    } catch (error) {
      throw new BadRequestException(error);
    }
  }

  findActiveAsset(): Promise<Asset[]> {
    return this.assetRepository.find({
      where: {
        isActive: true,
      },
    });
  }

  async findActiveAssetType(): Promise<AssetType[]> {
    return this.assetTypeRepository.find({
      where: {
        isActive: true,
      },
    });
  }

  async findOneAsset(id: number): Promise<Asset> {
    const asset = await this.assetRepository.findOne({
      where: { id, isActive: true },
    });
    if (!asset) {
      throw new NotFoundException(
        `Asset with ID ${id} not found or is inactive`,
      );
    }
    return asset;
  }

  async findOneAssetType(id: number): Promise<AssetType> {
    const assetType = await this.assetTypeRepository.findOne({
      where: { id, isActive: true },
    });
    if (!assetType) {
      throw new NotFoundException(
        `Asset Type with ID ${id} not found or is inactive`,
      );
    }
    return assetType;
  }

  async deactivateAsset(id: number): Promise<Asset> {
    const assetData = await this.assetRepository.findOne({
      where: { id, isActive: true },
    });
    if (!assetData) {
      throw new NotFoundException(
        `Asset with ID ${id} not found or is inactive`,
      );
    }
    assetData.isActive = false;
    return this.assetRepository.save(assetData);
  }

  async deactivateAssetType(id: number): Promise<AssetType> {
    const assetTypeData = await this.assetTypeRepository.findOne({
      where: { id, isActive: true },
    });
    if (!assetTypeData) {
      throw new NotFoundException(
        `Asset Type with ID ${id} not found or is inactive`,
      );
    }
    assetTypeData.isActive = false;
    return this.assetTypeRepository.save(assetTypeData);
  }

  // Updating asset
  async updateAsset(updateAssetDto: UpdateAssetDto) {
    const { id, empId, ...updatedAsset } = updateAssetDto;

    // Find the asset by ID
    const asset = await this.assetRepository.findOne({
      where: { id },
      relations: ['empId'], // Include employee relation if needed
    });

    if (!asset) {
      throw new NotFoundException(`Asset with ID ${id} not found`);
    }

    // Check if the asset is being reassigned
    if (empId && empId !== asset.empId?.id) {
      const existingAssignment = await this.assetRepository.findOne({
        where: {
          assetName: updatedAsset?.assetName || asset?.assetName,
          assetType: updatedAsset?.assetType || asset?.assetType,
          employeeId: updatedAsset?.employeeId || asset?.employeeId, // Ensure the asset is currently assigned
        },
      });

      if (existingAssignment) {
        throw new BadRequestException(
          `Asset ${existingAssignment.assetName} (${existingAssignment.assetType}) is already assigned to employee ID ${existingAssignment?.employeeId}.`,
        );
      }
    }

    // Update the asset with new data
    Object.assign(asset, updatedAsset);

    if (empId) {
      const newEmployee = await this.employeeRepository.findOne({
        where: { id: empId },
      });

      if (!newEmployee) {
        throw new BadRequestException(`Employee with ID ${empId} not found`);
      }

      asset.empId = newEmployee;

      // Send notification to the new employee
      const notificationData = {
        employeeId: empId,
        title: `Asset Reassigned`,
        content: `Asset ${asset?.assetName} ${asset?.assetType} has been assigned to you`,
        route: Routes.MY_ASSET,
      };

      await this.notificationService.createNotification(notificationData);
    }

    // Save the updated asset back to the database
    return this.assetRepository.save(asset);
  }

  // Updating asset type
  async updateAssetType(updateAssetTypeDto: UpdateAssetTypeDto) {
    const { id, assetName, ...rest } = updateAssetTypeDto;

    // Find the asset type by ID
    const assetType = await this.assetTypeRepository.findOne({
      where: { id, isActive: true },
      relations: ['organizationId'],
    });

    if (!assetType) {
      throw new NotFoundException(`Asset type with ID ${id} not found`);
    }

    // Check if another asset type with the same name exists (case-insensitive, excluding current ID, within the same org)
    if (assetName) {
      const existingAssetType = await this.assetTypeRepository.findOne({
        where: {
          assetName: ILike(assetName), // case-insensitive
          id: Not(id), // exclude current record
          organizationId: assetType.organizationId, // ✅ restrict to same org
          isActive: true,
        },
      });

      if (existingAssetType) {
        throw new BadRequestException(
          `Asset type with the name "${assetName}" already exists. Please try giving a different name.`,
        );
      }

      assetType.assetName = assetName;
    }

    // Update other fields
    Object.assign(assetType, rest);

    return this.assetTypeRepository.save(assetType);
  }

  async findActiveAssetTypeByOrgId(orgId: number): Promise<AssetType[]> {
    return this.assetTypeRepository.find({
      where: {
        isActive: true,
        organizationId: { id: orgId },
      },
    });
  }
}
