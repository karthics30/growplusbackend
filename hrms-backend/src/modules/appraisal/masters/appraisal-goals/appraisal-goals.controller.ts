import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import { AppraisalGoalsService } from './appraisal-goals.service';
import { CreateAppraisalGoalDto } from './dto/create-appraisal-goal.dto';
import { UpdateAppraisalGoalDto } from './dto/update-appraisal-goal.dto';
import { Public } from 'common/decorators/public.decorator';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Goal } from './entities/appraisal-goal.entity';

@ApiTags('Appraisal Goals')
@Controller('appraisal-goals')
export class AppraisalGoalsController {
  constructor(private readonly appraisalGoalsService: AppraisalGoalsService) {}

  @ApiBody({ type: CreateAppraisalGoalDto })
  @Post()
  create(@Body() createAppraisalGoalDto: CreateAppraisalGoalDto) {
    return this.appraisalGoalsService.create(createAppraisalGoalDto);
  }
  @Get('organization/:organizationId')
  async getAllGoalsById(
    @Param('organizationId') organizationId: number,
  ): Promise<Goal[]> {
    return this.appraisalGoalsService.getAllGoalsById(organizationId);
  }

  @Get(':organizationId/:departmentId')
  async getAllGoalsByOrgIdAndDepartmentId(
    @Param('organizationId') organizationId: number,
    @Param('departmentId') departmentId: number,
  ): Promise<Goal[]> {
    return this.appraisalGoalsService.getAllGoalsByOrgIdAndDepartmentId(
      organizationId,
      departmentId,
    );
  }

  @Get(':id')
  async getById(@Param('id') id: number): Promise<Goal[]> {
    return this.appraisalGoalsService.getById(id);
  }
  @ApiBody({ type: UpdateAppraisalGoalDto })
  @Post('update')
  async updateGoal(@Body() updateGoalDto: UpdateAppraisalGoalDto) {
    return this.appraisalGoalsService.updateGoal(
      updateGoalDto.id,
      updateGoalDto,
    );
  }

  @Post('soft-delete')
  async softDeleteGoal(@Body() updateGoalDto: UpdateAppraisalGoalDto) {
    if (!updateGoalDto || !updateGoalDto.id) {
      throw new NotFoundException('Goal ID is required');
    }
    return this.appraisalGoalsService.softDeleteGoal(updateGoalDto.id);
  }
}
