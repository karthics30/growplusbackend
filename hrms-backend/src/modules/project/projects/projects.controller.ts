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
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';

@Controller('projects')
@ApiTags('project')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @ApiBody({ type: CreateProjectDto })
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  async findAll() {
    const data = await this.projectsService.findProjects();
    {
      return data.length ? data : { message: 'No data found' };
    }
  }

  @Get('org/:orgId')
  async getProjectsByOrg(@Param('orgId') orgId: number) {
    return this.projectsService.findProjectsByOrgId(orgId);
  }

  @Get('selected')
  async findWantedProjects() {
    const data = await this.projectsService.findWantedProjects();
    {
      return data.length ? data : { message: 'No data found' };
    }
  }

  @Get(':id')
  async findOneById(@Param('id') id: string) {
    const data = await this.projectsService.findOneProject(Number(id));
    return data ? data : { message: 'No data found' };
  }

  @Post('delete')
  @ApiBody({
    description: 'Delete a Project',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
      },
      required: ['id'],
    },
  })
  async deactivateProject(@Body() body: { id: number }) {
    const { id } = body;
    const data = await this.projectsService.deactivateProject(id);
    return {
      message: `Project with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Post('update')
  @ApiBody({ type: UpdateProjectDto })
  async updateProject(@Body() updateProjectDto: UpdateProjectDto) {
    const updateProject =
      await this.projectsService.updateProject(updateProjectDto);
    return {
      statusCode: HttpStatus.OK,
      message: `Project updated successfully`,
      data: updateProject,
    };
  }
}
