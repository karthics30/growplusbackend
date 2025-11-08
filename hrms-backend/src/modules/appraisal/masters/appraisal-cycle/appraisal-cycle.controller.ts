import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UploadedFiles,
  UseInterceptors,
  UploadedFile,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { AppraisalCycleService } from './appraisal-cycle.service';
import { CreateAppraisalCycleDto } from './dto/create-appraisal-cycle.dto';
import { UpdateAppraisalCycleDto } from './dto/update-appraisal-cycle.dto';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppraisalCycle } from './entities/appraisal-cycle.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Public } from 'common/decorators/public.decorator';
import { RemoveEmployeeDto } from './dto/remove-employee.dto';
import { CreateEmployeesToAppraisalDto } from './dto/create-employee-to-appraisal.dto';
import { saveFile } from 'common/utils/fileUtils';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UpdateAppraisalCycleStatusDto } from './dto/update-employee-to-appraisal.dto';
import { EmployeeAppraisalCycle } from './entities/employee-appraisal-cycle.entity';

@ApiTags('Appraisal Cycles')
@Controller('appraisal-cycle')
export class AppraisalCycleController {
  constructor(private readonly appraisalCycleService: AppraisalCycleService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async create(@Body() data: any, @UploadedFile() file: Express.Multer.File) {
    // Parse the data to match DTO
    const parsedData: CreateAppraisalCycleDto = data;

    // Process the file if present
    if (file) {
      const filePath = saveFile(file, 'uploads/appraisal/files'); // Define the directory

      // Attach file metadata to parsedData if needed
      const fileMetadata = [
        {
          filePath,
          uploadedAt: new Date(),
        },
      ];

      parsedData.fileName = fileMetadata; // Assuming `files` is an array in the DTO
    }

    // Call the service to save the appraisal cycle
    return await this.appraisalCycleService.create(parsedData);
  }

  @Get()
  findAll() {
    return this.appraisalCycleService.findAll();
  }

  // Find all appraisal cycles by organizationId

  @Get('/organization/:organizationId')
  findAllByOrganizationId(@Param('organizationId') organizationId: number) {
    return this.appraisalCycleService.findAllByOrganizationId(organizationId);
  }

  // Find one appraisal cycle by ID

  @Get('/:id')
  findOneById(@Param('id') id: number) {
    return this.appraisalCycleService.findOneById(id);
  }

  @Post('update')
  @UseInterceptors(FileInterceptor('file')) // Handle file upload
  async updateAppraisalCycle(
    @Body() updateAppraisalCycleDto: UpdateAppraisalCycleDto, // Get the body which contains the DTO
    @UploadedFile() file: Express.Multer.File, // The uploaded file
  ) {
    const { id } = updateAppraisalCycleDto; // Extract the ID from DTO

    if (!id) {
      throw new NotFoundException('Appraisal Cycle ID is required');
    }

    // Process the file if present
    if (file) {
      const filePath = saveFile(file, 'uploads/appraisal/files'); // Define the directory

      // Attach file metadata to DTO if needed
      const fileMetadata = [
        {
          filePath,
          uploadedAt: new Date(),
        },
      ];

      // Attach the file metadata to the DTO
      updateAppraisalCycleDto.fileName = fileMetadata;
    }

    // Call the service to update the appraisal cycle with both the DTO and file
    return await this.appraisalCycleService.update(updateAppraisalCycleDto);
  }

  @Post('delete') // Use POST instead of DELETE to send data in the body
  async delete(@Body('id') id: number): Promise<AppraisalCycle> {
    return this.appraisalCycleService.delete(id);
  }

  @Get('active-employees/:id')
  async getActiveEmployees(
    @Param('id', ParseIntPipe) appraisalCycleId: number,
  ): Promise<Employee[]> {
    return this.appraisalCycleService.getActiveEmployeesByAppraisalCycle(
      appraisalCycleId,
    );
  }

  // Post method to remove employee by changing isActive to false
  @Post('remove-employee')
  @ApiBody({ type: RemoveEmployeeDto })
  async removeEmployee(@Body() removeEmployeeDto: RemoveEmployeeDto) {
    const { employeeId, appraisalCycleId } = removeEmployeeDto;

    await this.appraisalCycleService.removeEmployeeFromAppraisalCycle(
      employeeId,
      appraisalCycleId,
    );
    return { message: 'Employee removed from appraisal cycle' };
  }

  @Post('add-employee-appraisal')
  @ApiBody({ type: CreateEmployeesToAppraisalDto })
  createAppraisalCycleEmployees(
    @Body() createDto: CreateEmployeesToAppraisalDto,
  ) {
    return this.appraisalCycleService.createAppraisalCycleEmployees(createDto);
  }

  @Get('by-reviewer-and-cycle/:reviewer_id/:appraisal_cycle_id')
  async getByReviewerAndCycle(
    @Param('reviewer_id') reviewerId: number,
    @Param('appraisal_cycle_id') appraisalCycleId: number,
  ) {
    return this.appraisalCycleService.getEmployeesByReviewerAndCycle(
      reviewerId,
      appraisalCycleId,
    );
  }

  @Get('by-reviewer-and-cycle/:reviewer_id')
  async getAppraisalByReviewer(@Param('reviewer_id') reviewerId: number) {
    return this.appraisalCycleService.getAppraisalByReviewer(reviewerId);
  }

  @Get('department/:departmentId/:appraisalId')
  async getAppraisalByDepartmentAndAppraisal(
    @Param('departmentId') departmentId: number,
    @Param('appraisalId') appraisalId: number,
  ) {
    return this.appraisalCycleService.getAppraisalByDepartmentAndAppraisal(
      departmentId,
      appraisalId,
    );
  }

  @Get('department/:departmentId')
  async getAppraisalByDepartment(@Param('departmentId') departmentId: number) {
    return this.appraisalCycleService.getAppraisalByDepartment(departmentId);
  }

  @Get('by-employee/:employeeId')
  async getAppraisalByEmployee(@Param('employeeId') employeeId: number) {
    return this.appraisalCycleService.getAppraisalByEmployee(employeeId);
  }

  @Post('status-update')
  async updateStatus(@Body() dto: UpdateAppraisalCycleDto) {
    return this.appraisalCycleService.updateStatus(dto);
  }

  @Post('employee/appraisal-status')
  @ApiOperation({
    summary: 'Update the status of an employee in the appraisal cycle',
  })
  @ApiResponse({
    status: 200,
    description: 'Appraisal cycle status updated successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Employee not found or not assigned to the appraisal cycle.',
  })
  async updateStatusEmployee(
    @Body() updateStatusDto: UpdateAppraisalCycleStatusDto,
  ) {
    const { employeeId, appraisalCycleId, status, rating } = updateStatusDto;

    const result = await this.appraisalCycleService.updateAppraisalCycleStatus(
      employeeId,
      appraisalCycleId,
      status,
      rating,
    );

    return result;
  }

  @Get('already-in-appraisal/:departmentId')
  async getEmployeeIsAlreadyInAppraisal(
    @Param('departmentId') departmentId: string,
  ) {
    const parsedDepartmentId = parseInt(departmentId, 10);
    if (isNaN(parsedDepartmentId)) {
      throw new BadRequestException(
        'Invalid departmentId. Must be an integer.',
      );
    }
    return this.appraisalCycleService.getEmployeeIsAlreadyInAppraisal(
      parsedDepartmentId,
    );
  }
}
