import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  NotFoundException,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CandidateApplicationsService } from './candidate_application.service';
import { CreateCandidateApplicationDto } from './dto/create-candidate_application.dto';
import { UpdateCandidateApplicationDto } from './dto/update-candidate_application.dto';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CandidateApplication } from './entities/candidate_application.entity';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as fs from 'fs';
import { v4 as uuid } from 'uuid';
import { UpdateCandidateStatusDto } from './dto/update-candidate-status.dto';

@Controller('candidate-applications')
@ApiTags('Candidate Applications')
export class CandidateApplicationsController {
  constructor(
    private readonly candidateApplicationsService: CandidateApplicationsService,
  ) {}

  @Post('create')
  @UseInterceptors(
    FileInterceptor('resume', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const user = (req as any).user;

          const orgName = user?.orgId?.toString() || 'default-org';
          const applyingRole = req?.body?.applyingFor;

          const folderPath = `./public/uploads/resumes/${orgName}/${applyingRole}`;

          // Create folder if it doesn't exist
          if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
          }

          cb(null, folderPath);
        },
        filename: (req, file, cb) => {
          const firstName = req.body.firstName || 'unknown';
          const applyingFor = req.body.applyingFor || 'role';
          const workExperience = req.body.workExperience || '0';

          const ext = extname(file.originalname); // e.g., .pdf
          const safeFirstName = firstName.replace(/\s+/g, '-'); // replace spaces
          const safeRole = applyingFor.replace(/\s+/g, '-');

          const filename = `${safeFirstName}-${safeRole}-${workExperience}${ext}`;
          cb(null, filename);
        },
      }),
    }),
  )
  async create(
    @UploadedFile() file: Express.Multer.File,

    @Body() createCandidateApplicationDto: CreateCandidateApplicationDto,
  ) {
    createCandidateApplicationDto.resume = file?.path;

    return this.candidateApplicationsService.create(
      createCandidateApplicationDto,
    );
  }

  @Post('update')
  async update(
    @Body() updateCandidateApplicationDto: UpdateCandidateApplicationDto,
  ) {
    const updatedCandidateApplication =
      await this.candidateApplicationsService.update(
        updateCandidateApplicationDto,
      );
    return {
      statusCode: HttpStatus.OK,
      message: 'Candidate Application updated successfully',
      data: updatedCandidateApplication,
    };
  }

  @Post('remove')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          example: 1,
          description: 'The ID of the candidate application to deactivate',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Candidate application deactivated successfully.',
  })
  @ApiResponse({ status: 404, description: 'Candidate application not found.' })
  async remove(@Body() body: { id: number }): Promise<{ message: string }> {
    return this.candidateApplicationsService.remove(body.id);
  }

  @Get()
  async findAll() {
    const candidateApplications =
      await this.candidateApplicationsService.findAll();
    return candidateApplications.length
      ? candidateApplications
      : { message: 'No data found' };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const candidateApplication =
      await this.candidateApplicationsService.findOne(+id);
    return candidateApplication
      ? candidateApplication
      : { message: `Candidate Application with ID ${id} not found` };
  }

  @Get('applied/candidates/:orgId')
  async findAppliedCandidate(
    @Param('orgId') orgId: number,
  ): Promise<CandidateApplication[] | { message: string }> {
    const result =
      await this.candidateApplicationsService.findAppliedCandidate(orgId);

    if (Array.isArray(result) && result.length > 0) {
      return result;
    } else {
      return { message: 'No active applications' };
    }
  }

  @Get('scheduled/candidates/:orgId')
  async findScheduledCandidates(
    @Param('orgId') orgId: number,
  ): Promise<CandidateApplication[] | { message: string }> {
    const result =
      await this.candidateApplicationsService.findScheduledCandidates(orgId);

    if (Array.isArray(result) && result.length > 0) {
      return result;
    } else {
      return { message: 'No active applications' };
    }
  }

  @Get('selected/candidates/:orgId')
  async findSelectedCandidates(
    @Param('orgId') orgId: number,
  ): Promise<CandidateApplication[] | { message: string }> {
    const result =
      await this.candidateApplicationsService.findSelectedCandidates(orgId);

    if (Array.isArray(result) && result.length > 0) {
      return result;
    } else {
      return { message: 'No selected applications' };
    }
  }

  @Get('rejected/candidates/:orgId')
  async findRejectedCandidates(
    @Param('orgId') orgId: number,
  ): Promise<CandidateApplication[] | { message: string }> {
    const result =
      await this.candidateApplicationsService.findRejectedCandidates(orgId);

    if (Array.isArray(result) && result.length > 0) {
      return result;
    } else {
      return { message: 'No rejected applications' };
    }
  }

  @Get('offered/candidates/:orgId')
  async findOfferedCandidates(
    @Param('orgId') orgId: number,
  ): Promise<CandidateApplication[] | { message: string }> {
    const result =
      await this.candidateApplicationsService.findOfferedCandidates(orgId);

    if (Array.isArray(result) && result.length > 0) {
      return result;
    } else {
      return { message: 'No offered applications' };
    }
  }

  @Get('declined/candidates/:orgId')
  async findDeclinedCandidates(
    @Param('orgId') orgId: number,
  ): Promise<CandidateApplication[] | { message: string }> {
    const result =
      await this.candidateApplicationsService.findDeclinedCandidates(orgId);

    if (Array.isArray(result) && result.length > 0) {
      return result;
    } else {
      return { message: 'No declined applications' };
    }
  }

  //update the status
  @Post('update-status')
  @ApiBody({ type: UpdateCandidateStatusDto })
  @ApiResponse({
    status: 200,
    description: 'Candidate application status updated successfully.',
  })
  @ApiResponse({ status: 404, description: 'Candidate application not found.' })
  async updateStatus(
    @Body() updateCandidateStatusDto: UpdateCandidateStatusDto,
  ) {
    const updatedCandidateApplication =
      await this.candidateApplicationsService.updateStatus(
        updateCandidateStatusDto,
      );
    return {
      statusCode: HttpStatus.OK,
      message: 'Candidate Application status updated successfully',
      data: updatedCandidateApplication,
    };
  }
}
