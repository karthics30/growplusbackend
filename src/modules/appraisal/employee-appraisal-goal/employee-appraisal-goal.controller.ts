import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  NotFoundException,
} from '@nestjs/common';
import { EmployeeAppraisalGoalService } from './employee-appraisal-goal.service';
import { CreateEmployeeAppraisalGoalDto } from './dto/create-employee-appraisal-goal.dto';
import { UpdateEmployeeAppraisalGoalDto } from './dto/update-employee-appraisal-goal.dto';
import { Public } from 'common/decorators/public.decorator';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { EmployeeAppraisalGoal } from './entities/employee-appraisal-goal.entity';
import { UpdateEmployeeAppraisalKraDto } from './dto/update-employee-appraisal-kra.dto';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { json } from 'stream/consumers';
import { saveFile } from 'common/utils/fileUtils';
import { InjectRepository } from '@nestjs/typeorm';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Repository } from 'typeorm';
import { AppraisalCycle } from '../masters/appraisal-cycle/entities/appraisal-cycle.entity';
import { Goal } from '../masters/appraisal-goals/entities/appraisal-goal.entity';

@ApiTags('employee-appraisal-goal')
@Controller('employee-appraisal-goal')
export class EmployeeAppraisalGoalController {
  constructor(
    private readonly employeeAppraisalGoalService: EmployeeAppraisalGoalService,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>, // Inject repository
    @InjectRepository(AppraisalCycle)
    private readonly appraisalRepository: Repository<AppraisalCycle>, // Inject repository
    @InjectRepository(EmployeeAppraisalGoal)
    private readonly goalRepository: Repository<EmployeeAppraisalGoal>, // Inject repository
  ) {}
  @ApiBody({ type: CreateEmployeeAppraisalGoalDto })
  @Post()
  create(
    @Body() createEmployeeAppraisalGoalDto: CreateEmployeeAppraisalGoalDto,
  ) {
    const { employeeId, appraisalId, kraId, goalId, mandatory } =
      createEmployeeAppraisalGoalDto;

    return this.employeeAppraisalGoalService.create(
      createEmployeeAppraisalGoalDto,
      employeeId,
      appraisalId,
      kraId,
      goalId,
      mandatory,
    );
  }

  @Get(':employeeId/:appraisalId')
  async getGoals(
    @Param('employeeId') employeeId: number,
    @Param('appraisalId') appraisalId: number,
  ): Promise<EmployeeAppraisalGoal[]> {
    return this.employeeAppraisalGoalService.getGoalsByEmployeeIdAndAppraisalId(
      employeeId,
      appraisalId,
    );
  }

  @Get(':employeeId')
  async getGoalsByEmployeeId(
    @Param('employeeId') employeeId: number,
  ): Promise<EmployeeAppraisalGoal[]> {
    return this.employeeAppraisalGoalService.getGoalsByEmployeeId(employeeId);
  }

  @Get(':appraisalId')
  async getGoalsByAppraisalCycleId(
    @Param('appraisalId') appraisalId: number,
  ): Promise<EmployeeAppraisalGoal[]> {
    return this.employeeAppraisalGoalService.getGoalsByAppraisalCycleId(
      appraisalId,
    );
  }

  @Post('update-kra')
  async updateKra(
    @Body() updateEmployeeAppraisalKraDto: UpdateEmployeeAppraisalKraDto,
  ) {
    return await this.employeeAppraisalGoalService.updateKra(
      updateEmployeeAppraisalKraDto,
    );
  }

  @Post('update-status')
  @UseInterceptors(FileInterceptor('file'))
  async updateGoalStatus(
    @Body() data: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (data.comments && typeof data.comments === 'string') {
      data.comments = JSON.parse(data.comments);
    }

    let parsedData: UpdateEmployeeAppraisalGoalDto = data; // Directly use the data as it's already parsed
    let statusDoc = [];

    const employeeId =
      data.employeeId || data.comments?.[0]?.employeeId || 'unknown';

    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
      select: ['firstName'], // Assuming 'firstName' is the field for the employee's name
    });

    const goalId = data.id;

    const goal = await this.goalRepository.findOne({
      where: { id: goalId },
    });

    if (file) {
      // Generate the file path
      const filePath = saveFile(
        file,
        `organization/${employeeId}(${employee.firstName})/${goal.id}`,
      );

      // Generate a unique ID for the new file
      const newFileId = goal.fileName ? goal.fileName.length + 1 : 1;

      // Check if there are existing files and append the new file with the unique ID
      if (goal.fileName && Array.isArray(goal.fileName)) {
        statusDoc = [
          ...goal.fileName, // Use goal.fileName, not goal.id
          {
            id: newFileId,
            pathName: filePath,
            createdAt: new Date().toISOString(),
          },
        ];
      } else {
        // If no existing files, initialize the array with the new file
        statusDoc = [
          {
            id: newFileId,
            pathName: filePath,
            createdAt: new Date().toISOString(),
          },
        ];
      }
    } else if (goal.fileName && Array.isArray(goal.fileName)) {
      // If no file is uploaded, retain the existing files
      statusDoc = goal.fileName;
    }

    // Include the updated file details in the parsed data
    parsedData = { ...parsedData, fileName: statusDoc };

    return await this.employeeAppraisalGoalService.updateGoalStatus(parsedData);
  }

  @Get('calculate-percentage/:employeeId/:appraisalCycleId')
  async calculateEmployeeGoalPercentage(
    @Param('employeeId') employeeId: number,
    @Param('appraisalCycleId') appraisalCycleId: number,
  ) {
    if (!employeeId || !appraisalCycleId) {
      throw new NotFoundException(
        'Employee ID and Appraisal Cycle ID are required',
      );
    }

    const result =
      await this.employeeAppraisalGoalService.calculateEmployeeGoalPercentage(
        employeeId,
        appraisalCycleId,
      );

    return {
      message: 'Overall goal percentage calculated successfully',
      data: result,
    };
  }
}
