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
import { RatingService } from './rating.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';
import { Rating } from './entities/rating.entity';
@ApiTags('rating')
@Controller('rating')
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}
  @ApiBody({ type: CreateRatingDto })
  @Post()
  create(@Body() createRatingDto: CreateRatingDto) {
    return this.ratingService.create(createRatingDto);
  }
  @ApiBody({ type: UpdateRatingDto })
  @Post('update')
  async update(@Body() updateRatingDto: UpdateRatingDto) {
    return this.ratingService.update(updateRatingDto.id, updateRatingDto);
  }

  @Post('delete')
  async delete(@Body() updateRatingDto: UpdateRatingDto) {
    if (!updateRatingDto || !updateRatingDto.id) {
      throw new NotFoundException('Goal ID is required');
    }
    return this.ratingService.delete(updateRatingDto.id);
  }

  @Get('organization/:organizationId')
  async getAllByOrganizationId(
    @Param('organizationId') organizationId: number,
  ): Promise<Rating[]> {
    return this.ratingService.getAllByOrganizationId(organizationId);
  }
  @Get(':id')
  async getById(@Param('id') id: number): Promise<Rating> {
    return this.ratingService.getById(id);
  }
}
