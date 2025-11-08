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
import { RequirementService } from './requirement.service';
import { CreateRequirementDto } from './dto/create-requirement.dto';
import { UpdateRequirementDto } from './dto/update-requirement.dto';
import { ApiBody, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { DeleteDepartment, DeleteDesignation } from './dto/deleteById.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { CreateDesignationDto } from './dto/create-designation.dto';
import { UpdateDesignationDto } from './dto/update-designation.dto';
import { Requirement } from './entities/requirement.entity';
import { Public } from 'common/decorators/public.decorator';
import { Department } from './entities/department.entity';
import { Designation } from './entities/designation.entity';

@Controller('requirement')
@ApiTags('Requirement, Department, Designation controller')
export class RequirementController {
  constructor(private readonly requirementService: RequirementService) {}

  //Department
  @Post('department')
  @ApiBody({ type: CreateDepartmentDto })
  createDepartment(@Body() createDepartmentDto: CreateDepartmentDto) {
    return this.requirementService.createDepartment(createDepartmentDto);
  }

  @Get('department')
  async findActiveDepartment() {
    const departmentType = await this.requirementService.findActiveDepartment();
    return departmentType.length
      ? departmentType
      : { message: 'No data found' };
  }

  @Get('all/department')
  async findAllDepartment() {
    const departmentType = await this.requirementService.findAllDepartment();
    return departmentType.length
      ? departmentType
      : { message: 'No data found' };
  }

  @Get('department/:id') // Updated path for asset type
  async findOneDepartment(@Param('id') id: string) {
    const departmentData = await this.requirementService.findOneDepartment(
      Number(id),
    );
    return departmentData ? departmentData : { message: 'No data found' };
  }

  @Get('all/department/:id') // Updated path for asset type
  async findOneAllDepartment(@Param('id') id: string) {
    const departmentData = await this.requirementService.findOneAllDepartment(
      Number(id),
    );
    return departmentData ? departmentData : { message: 'No data found' };
  }

  @ApiParam({ name: 'orgId', description: 'ID of the organization' })
  @Get('by-organization/department/:orgId')
  async getDepartmentsByOrganization(
    @Param('orgId') orgId: number,
  ): Promise<Department[]> {
    return this.requirementService.getDepartmentsByOrg(orgId);
  }

  @Post('department/delete')
  @ApiBody({ type: DeleteDepartment }) // This adds the body to Swagger documentation
  async removeAssetType(@Body() body: DeleteDepartment) {
    const { id } = body;
    const data = await this.requirementService.deactivateDepartment(+id);
    return {
      message: `Department with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Post('department/update')
  @ApiBody({ type: UpdateDepartmentDto })
  async updateDepartment(@Body() updateDepartmentDto: UpdateDepartmentDto) {
    const updatedAssetType =
      await this.requirementService.updateDepartment(updateDepartmentDto);
    return {
      statusCode: HttpStatus.OK,
      message: `Department updated successfully`,
      data: updateDepartmentDto,
    };
  }

  //designation
  @Post('designation') // POST /asset/type
  @ApiBody({ type: CreateDesignationDto }) // This adds the body to Swagger documentation
  createDesignation(@Body() createDesignationDto: CreateDesignationDto) {
    return this.requirementService.createDesignation(createDesignationDto);
  }

  @Get('designation')
  async findActiveDesignation() {
    const designationType =
      await this.requirementService.findActiveDesignation();
    return designationType.length
      ? designationType
      : { message: 'No data found' };
  }

  @Get('designation/:id') // Updated path for asset type
  async findOneDesignation(@Param('id') id: string) {
    const designation = await this.requirementService.findOneDesignation(
      Number(id),
    );
    return designation ? designation : { message: 'No data found' };
  }

  @ApiParam({ name: 'orgId', description: 'ID of the organization' })
  @Get('by-organization/designation/:orgId')
  async getDesignationByOrganization(
    @Param('orgId') orgId: number,
  ): Promise<Designation[]> {
    return this.requirementService.getDesignationsByOrg(orgId);
  }

  @Post('designation/delete')
  @ApiBody({ type: DeleteDesignation }) // This adds the body to Swagger documentation
  async removeDesignation(@Body() body: DeleteDesignation) {
    const { id } = body;
    const data = await this.requirementService.deactivateDesignation(+id);
    return {
      message: `Designation with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Post('designation/update')
  @ApiBody({ type: UpdateDesignationDto })
  async updateDesignation(@Body() updateDesignationDto: UpdateDesignationDto) {
    const updatedAssetType =
      await this.requirementService.updateDesignation(updateDesignationDto);
    return {
      statusCode: HttpStatus.OK,
      message: `Department updated successfully`,
      data: updateDesignationDto,
    };
  }

  //Requirement

  @Post('create')
  @ApiBody({ type: CreateRequirementDto })
  async create(@Body() createRequirementDto: CreateRequirementDto) {
    const requirement =
      await this.requirementService.create(createRequirementDto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Requirement created successfully',
      data: requirement,
    };
  }

  @Post('update')
  @ApiBody({ type: UpdateRequirementDto })
  async update(@Body() updateRequirementDto: UpdateRequirementDto) {
    const updatedRequirement =
      await this.requirementService.update(updateRequirementDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Requirement updated successfully',
      data: updatedRequirement,
    };
  }

  @Post('delete')
  @ApiBody({
    description: 'Deactivate a requirement by ID',
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          example: 1,
          description: 'The ID of the requirement to be deactivated',
        },
      },
      required: ['id'],
    },
  })
  async deactivate(@Body() body: { id: number }) {
    const data = await this.requirementService.deactivate(body.id);
    return {
      message: `Requirement with ID ${body.id} deactivated successfully`,
      data,
    };
  }

  @Get()
  async findAll() {
    const requirements = await this.requirementService.findAll();
    return requirements.length ? requirements : { message: 'No data found' };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const requirement = await this.requirementService.findOne(+id);
    return requirement ? requirement : { message: 'No data found' };
  }

  @Get('open/requirements/:organizationId')
  async findOpenRequirements(@Param('organizationId') organizationId: number) {
    const requirements =
      await this.requirementService.findOpenRequirements(organizationId);
    return requirements.length
      ? requirements
      : { message: 'No open requirements found' };
  }

  @Get('closed/requirements/:organizationId')
  async findClosedRequirements(
    @Param('organizationId') organizationId: number,
  ) {
    const requirements =
      await this.requirementService.findClosedRequirements(organizationId);
    return requirements.length
      ? requirements
      : { message: 'No closed requirements found' };
  }

  @Get('all/positions')
  async getAllRequirements(): Promise<Requirement[]> {
    return this.requirementService.findRequirementPositions();
  }

  @Post('update-status')
  async updateRequirementStatus(): Promise<void> {
    await this.requirementService.updateRequirementStatusWhenPositionsFilled();
  }
}
