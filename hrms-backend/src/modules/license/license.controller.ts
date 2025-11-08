import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpCode,
} from '@nestjs/common';
import { LicenseService } from './license.service';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { License } from './entities/license.entity';

@Controller('license')
export class LicenseController {
  constructor(private readonly licenseService: LicenseService) {}

  @Post()
  async createLicense(@Body() dto: CreateLicenseDto): Promise<License> {
    return this.licenseService.create(dto);
  }

  @Post('update')
  async updateLicense(@Body() dto: UpdateLicenseDto): Promise<License> {
    return this.licenseService.update(dto);
  }

  @Get('/get')
  async getAllLicenses(): Promise<License[]> {
    const data = await this.licenseService.findAll();
    return data; // Even if [], it'll return 200
  }

  @Get(':id')
  async getLicenseById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<License> {
    return this.licenseService.findById(id);
  }

  @Post('delete')
  async softDeleteLicense(
    @Body('id', ParseIntPipe) id: number,
  ): Promise<{ message: string }> {
    return this.licenseService.softDelete(id);
  }
}
