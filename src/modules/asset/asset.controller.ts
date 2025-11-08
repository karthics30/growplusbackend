import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
} from '@nestjs/common';
import { AssetService } from './asset.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { CreateAssetTypeDto } from './dto/create-asset-type.dto';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { DeleteAssetDto, DeleteAssetTypeDto } from './dto/deleteById.dto';
import { Http } from 'winston/lib/winston/transports';
import { UpdateAssetTypeDto } from './dto/update-asset-type.dto';
import { Asset } from './entities/asset.entity';

@Controller('asset')
@ApiTags('Asset controller')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Post()
  @ApiBody({ type: CreateAssetDto }) // This adds the body to Swagger documentation
  create(@Body() createAssetDto: CreateAssetDto) {
    return this.assetService.create(createAssetDto);
  }

  @Post('type') // POST /asset/type
  @ApiBody({ type: CreateAssetTypeDto }) // This adds the body to Swagger documentation
  createAssetType(@Body() createAssetTypeDto: CreateAssetTypeDto) {
    return this.assetService.createAssetType(createAssetTypeDto);
  }

  @Get('asset')
  async findAll() {
    const assetData = await this.assetService.findActiveAsset();
    return assetData.length ? assetData : { message: 'No data found' };
  }

  @Get('asset-type')
  async findAllAssetType() {
    const assetData = await this.assetService.findActiveAssetType();
    return assetData.length ? assetData : { message: 'No data found' };
  }

  @Get('asset-type/by-org/:orgId')
  async findActiveAssetTypeByOrgId(@Param('orgId') orgId: number) {
    const assetData = await this.assetService.findActiveAssetTypeByOrgId(
      Number(orgId),
    );
    return assetData.length ? assetData : { message: 'No data found' };
  }

  @Get(':id')
  async findOneAsset(@Param('id') id: string) {
    const assetData = await this.assetService.findOneAsset(Number(id));
    return assetData ? assetData : { message: 'No data found' };
  }

  @Get('asset/by-org/:id')
  async findAssetByOrgId(@Param('id') id: number) {
    const assetData = await this.assetService.findAssetByOrgId(Number(id));
    return assetData ? assetData : { message: 'No data found' };
  }

  @Get('asset-type/:id') // Updated path for asset type
  async findOneAssetType(@Param('id') id: string) {
    const assetData = await this.assetService.findOneAssetType(Number(id));
    return assetData ? assetData : { message: 'No data found' };
  }

  @Get('asset-type/by-org/:id') // Updated path for asset type
  async findAssetTypeByOrgId(@Param('id') id: number) {
    const assetData = await this.assetService.findAssetTypeByOrgId(Number(id));
    return assetData ? assetData : { message: 'No data found' };
  }

  @Post('delete-asset')
  @ApiBody({ type: DeleteAssetDto }) // This adds the body to Swagger documentation
  async removeAsset(@Body() body: DeleteAssetDto) {
    const { id } = body;
    const data = await this.assetService.deactivateAsset(+id);
    return {
      message: `Asset with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Post('delete-asset-type')
  @ApiBody({ type: DeleteAssetTypeDto }) // This adds the body to Swagger documentation
  async removeAssetType(@Body() body: DeleteAssetTypeDto) {
    const { id } = body;
    const data = await this.assetService.deactivateAssetType(+id);
    return {
      message: `Asset type with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Post('update-asset')
  @ApiBody({ type: UpdateAssetDto })
  async updateAsset(@Body() updateAssetDto: UpdateAssetDto) {
    const updatedAsset = await this.assetService.updateAsset(updateAssetDto);
    return {
      statusCode: HttpStatus.OK,
      message: `Asset updated successfully`,
      data: updateAssetDto,
    };
  }

  @Post('update-asset-type')
  @ApiBody({ type: UpdateAssetTypeDto })
  async updateAssetType(@Body() updateAssetTypeDto: UpdateAssetTypeDto) {
    const updatedAssetType =
      await this.assetService.updateAssetType(updateAssetTypeDto);
    return {
      statusCode: HttpStatus.OK,
      message: `Asset updated successfully`,
      data: updateAssetTypeDto,
    };
  }

  @Get('by-emp/:empId')
  async getAssetByEmpId(@Param('empId') empId: string): Promise<Asset[]> {
    return await this.assetService.getAssetByEmpId(empId);
  }
}
