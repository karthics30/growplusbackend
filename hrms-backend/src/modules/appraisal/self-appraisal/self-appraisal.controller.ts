import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { SelfAppraisalService } from './self-appraisal.service';
import { CreateSelfAppraisalDto } from './dto/create-self-appraisal.dto';
import { Public } from 'common/decorators/public.decorator';
import { ApiBody, ApiTags } from '@nestjs/swagger';

@ApiTags('SelfAppraisal') // Add an API tag for grouping in Swagger
@Controller('self-appraisal')
export class SelfAppraisalController {
  constructor(private readonly selfAppraisalService: SelfAppraisalService) {}

  @Post()
  @ApiBody({
    description: 'Create a new self-appraisal entry or multiple entries',
    type: [CreateSelfAppraisalDto], // This tells Swagger that the body will be an array of CreateSelfAppraisalDto
  })
  create(@Body() createSelfAppraisalDto: CreateSelfAppraisalDto[]) {
    return this.selfAppraisalService.create(createSelfAppraisalDto);
  }

  // New endpoint to find by employeeId and appraisalId
  @Get('by-employee-and-appraisal/:employeeId/:appraisalId')
  findByEmployeeAndAppraisal(
    @Param('employeeId') employeeId: number,
    @Param('appraisalId') appraisalId: number,
  ) {
    return this.selfAppraisalService.findByEmployeeAndAppraisal(
      employeeId,
      appraisalId,
    );
  }

  @Get('by-employee-and-appraisal/:employeeId/:appraisalId/:roleId')
  findByEmployeeAndAppraisalAndRoleId(
    @Param('employeeId') employeeId: number,
    @Param('appraisalId') appraisalId: number,
    @Param('roleId') roleId: number,
  ) {
    return this.selfAppraisalService.findByEmployeeAndAppraisalAndRoleId(
      employeeId,
      appraisalId,
      roleId,
    );
  }

  @Get()
  findAll() {
    return this.selfAppraisalService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.selfAppraisalService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.selfAppraisalService.remove(+id);
  }
}
