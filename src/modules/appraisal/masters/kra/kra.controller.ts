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
import { KraService } from './kra.service';
import { CreateKraDto } from './dto/create-kra.dto';
import { UpdateKraDto } from './dto/update-kra.dto';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Kra } from './entities/kra.entity';
import { Public } from 'common/decorators/public.decorator';

@ApiTags('KRA')
@Controller('kra')
export class KraController {
  constructor(private readonly kraService: KraService) {}

  @ApiBody({ type: CreateKraDto })
  @Post()
  create(@Body() createAppraisalGoalDto: CreateKraDto) {
    return this.kraService.create(createAppraisalGoalDto);
  }
  @Get('organization/:organizationId')
  async getAllKraById(
    @Param('organizationId') organizationId: number,
  ): Promise<Kra[]> {
    return this.kraService.getAllKraById(organizationId);
  }

  @Get(':organizationId/:departmentId')
  async getAllKraByOrgIdAndDepartmentId(
    @Param('organizationId') organizationId: number,
    @Param('departmentId') departmentId: number,
  ): Promise<Kra[]> {
    return this.kraService.getAllKraByOrgIdAndDepartmentId(
      organizationId,
      departmentId,
    );
  }

  @Get(':id')
  async getById(@Param('id') id: number): Promise<Kra[]> {
    return this.kraService.getById(id);
  }

  @ApiBody({ type: UpdateKraDto })
  @Post('update')
  async updateGoal(@Body() updateGoalDto: UpdateKraDto) {
    return this.kraService.updateKra(updateGoalDto.id, updateGoalDto);
  }

  @Post('soft-delete')
  async softDeleteGoal(@Body() updateGoalDto: UpdateKraDto) {
    if (!updateGoalDto || !updateGoalDto.id) {
      throw new NotFoundException('Goal ID is required');
    }
    return this.kraService.softDeleteKra(updateGoalDto.id);
  }
}
