import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { TeamService } from './team.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { ApiBody } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';

@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  @ApiBody({ type: CreateTeamDto })
  create(@Body() createTeamDto: CreateTeamDto) {
    return this.teamService.createPoints(createTeamDto);
  }

  @Get()
  async findAll() {
    const data = await this.teamService.getAllMembersByProject();
    {
      return data.length ? data : { message: 'No data found' };
    }
  }

  @Get('/project/:projectId')
  async getMembersByProjectId(@Param('projectId') projectId: number) {
    try {
      const teamMembers =
        await this.teamService.getMembersByProjectId(projectId);
      return teamMembers; // Send the data back as a response
    } catch (error) {
      return { message: error };
    }
  }

  @Get('/employee/:employeeId')
  async getEmployeeByProjectId(@Param('employeeId') employeeId: number) {
    try {
      const teamMembers =
        await this.teamService.getEmployeeByProjectId(employeeId);
      return teamMembers; // Send the data back as a response
    } catch (error) {
      return { message: error }; // Handle error gracefully
    }
  }

  @Post('remove')
  async removeEmployeesFromProject(
    @Body() removeTeamDto: { projectId: number; employeeIds: number[] },
  ) {
    return this.teamService.removeEmployeesFromProject(removeTeamDto);
  }

  @Get('employee/project-count/:employeeId')
  async getProjectCountByEmployee(
    @Param('employeeId', ParseIntPipe) employeeId: number,
  ): Promise<{ employeeId: number; projectCount: number }> {
    try {
      const projectCount =
        await this.teamService.getProjectCountByEmployee(employeeId);
      return { employeeId, projectCount };
    } catch (error) {
      throw new HttpException(
        error || 'Failed to fetch project count',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
