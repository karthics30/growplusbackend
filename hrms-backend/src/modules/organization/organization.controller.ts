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
import { OrganizationService } from './organization.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { ApiTags } from '@nestjs/swagger';

@Controller('organization')
@ApiTags('Organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post('create')
  async create(@Body() createOrganizationDto: CreateOrganizationDto) {
    const organization = await this.organizationService.create(
      createOrganizationDto,
    );
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Organization created successfully',
      data: organization,
    };
  }
  @Post('update')
  async update(@Body() updateOrganizationDto: UpdateOrganizationDto) {
    const updatedOrganization = await this.organizationService.update(
      updateOrganizationDto,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Organization updated successfully',
      data: updatedOrganization,
    };
  }

  @Post('delete')
  async remove(@Body() body: { id: number }) {
    const { id } = body;
    const data = await this.organizationService.deactivateOrganization(+id); // Call the service method to deactivate
    return {
      message: `Organization with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Get()
  async findAll() {
    const orgData = await this.organizationService.findActiveOrganizations();
    return orgData.length ? orgData : [];
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const organization = await this.organizationService.findOne(+id);
    return organization
      ? organization
      : { message: `Organization with ID ${id} not found or is inactive` };
  }

  @Post('bulk-upload')
  async bulkUpload(@Body() createOrganizationDtos: CreateOrganizationDto[]) {
    const organizations = await this.organizationService.bulkUpload(
      createOrganizationDtos,
    );
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Organizations uploaded successfully',
      data: organizations,
    };
  }
}
