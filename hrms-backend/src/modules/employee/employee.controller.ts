import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';
import { UpdateEmployeeProjectDto } from './dto/update-employee-project.dto';
import { Employee } from './entities/employee.entity';
import { CreateAdminDto } from './dto/create-admin.dto';

@Controller('employee')
@ApiTags('Employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post('create')
  async create(@Body() createEmployeeDto: CreateEmployeeDto) {
    const employee = await this.employeeService.create(createEmployeeDto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Employee created successfully',
      data: employee,
    };
  }

  @Post('admin')
  @ApiOperation({ summary: 'Create a new admin user' })
  @ApiResponse({ status: 201, description: 'Admin created successfully.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  async createAdmin(@Body() createAdminDto: CreateAdminDto) {
    const { name, email, orgId, roleId } = createAdminDto;
    return this.employeeService.createAdmin(name, email, orgId, roleId);
  }

  @Get('admin/:adminId')
  async getAllEmployeesByAdmin(@Param('adminId') adminId: number) {
    return this.employeeService.getAllAdmins(adminId);
  }

  @Post('update')
  async update(@Body() updateEmployeeDto: UpdateEmployeeDto) {
    const updatedEmployee =
      await this.employeeService.update(updateEmployeeDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Employee updated successfully',
      data: updatedEmployee,
    };
  }
  @Post('delete')
  @ApiBody({
    description: 'Delete an employee by ID',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
      },
      required: ['id'],
    },
  })
  async remove(@Body() body: { id: number }) {
    const { id } = body;
    await this.employeeService.remove(id);
    return {
      statusCode: HttpStatus.OK,
      message: `Employee with ID ${id} deleted successfully`,
    };
  }

  @Get()
  async findAll() {
    const empdata = await this.employeeService.findAll();
    return empdata.length ? empdata : { message: 'No data found' };
  }

  @Get('findReportingManager')
  async findReportingManager() {
    const empdata = await this.employeeService.findReportingManager();
    return empdata ? empdata : { message: 'No data found' };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const employee = await this.employeeService.findOne(+id);
    return employee || { message: `Employee with ID ${id} not found` };
  }

  @Post('bulk-upload')
  async bulkUpload(@Body() employeesData: CreateEmployeeDto[]) {
    const createdEmployees =
      await this.employeeService.bulkCreate(employeesData);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Employees created successfully',
      data: createdEmployees,
    };
  }

  @Get('organization/:id')
  async findEmployeebyOrgId(@Param('id') id: string) {
    const employees = await this.employeeService.findEmployeebyOrgId(+id);
    return employees.length
      ? employees
      : { message: `No employees found for organization ID ${id}` };
  }

  @Get('/department/:departmentId') // Route to get employee by departmentId
  async getEmployeeByDepartmentId(
    @Param('departmentId') departmentId: number,
  ): Promise<Employee[]> {
    const employee = await this.employeeService.getByDepartmentId(departmentId);

    if (!employee) {
      throw new NotFoundException(
        `Employee not found for department ID: ${departmentId}`,
      );
    }

    return employee;
  }
  @Get('employee-ids/:departmentId/:roleId')
  async getEmployeeIds(
    @Param('departmentId') departmentId?: number[], // Optional parameter
    @Param('roleId') roleId?: number[], // Optional parameter
  ): Promise<number[]> {
    return this.employeeService.getEmployeeIds(departmentId, roleId);
  }

  // @Get('check/:orgId')
  // async checkLicense(@Param('orgId') orgId: number) {
  //   return this.employeeService.checkLicenseAvailability(Number(orgId));
  // }
}
