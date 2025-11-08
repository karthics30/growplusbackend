import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
  Put,
  HttpStatus,
} from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { Announcement } from './entities/announcement.entity';
import {
  ApiOperation,
  ApiProperty,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';
import { IsInt, IsNotEmpty } from 'class-validator';

export class DeleteAnnouncementDto {
  @ApiProperty({
    description: 'ID of the announcement to be deleted',
    example: 1,
  })
  @IsInt({ message: 'ID must be an integer.' })
  @IsNotEmpty({ message: 'ID is required.' })
  id: number; // Ensure the id is validated correctly
}

@ApiTags('announcement')
@Controller('announcement')
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Post()
  async create(
    @Body() createAnnouncementDto: CreateAnnouncementDto,
  ): Promise<Announcement> {
    return this.announcementService.create(createAnnouncementDto);
  }

  @Get()
  async getAllAnnouncements(): Promise<Announcement[]> {
    return this.announcementService.getAllAnnouncements();
  }

  @Get(':id')
  async getAnnouncementById(@Param('id') id: number): Promise<Announcement> {
    return this.announcementService.getAnnouncementById(id);
  }

  @Get('by-target-audience/:departmentIds/:roleIds')
  async getAnnouncementsByTargetAudience(
    @Param('departmentIds') departmentIds?: string,
    @Param('roleIds') roleIds?: string,
  ): Promise<Announcement[]> {
    const departmentArray = departmentIds
      ? departmentIds.split(',').map(Number)
      : [];
    const roleArray = roleIds ? roleIds.split(',').map(Number) : [];

    return this.announcementService.getAnnouncementsByTargetAudience(
      departmentArray,
      roleArray,
    );
  }

  @Post('update')
  async updateAnnouncement(
    @Body() updateAnnouncementDto: UpdateAnnouncementDto,
  ) {
    const updatedAssetType = await this.announcementService.updateAnnouncement(
      updateAnnouncementDto,
    );
    return {
      statusCode: HttpStatus.OK,
      message: `Department updated successfully`,
      data: updateAnnouncementDto,
    };
  }

  @Post('soft-delete')
  async deleteAnnouncement(
    @Body() deleteAnnouncementDto: { id: number }, // Pass ID in the body
  ): Promise<{ id: number; message: string }> {
    const { id } = deleteAnnouncementDto;
    return this.announcementService.deleteAnnouncement(id);
  }
}
