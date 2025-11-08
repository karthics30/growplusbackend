import { Module } from '@nestjs/common';
import { RatingService } from './rating.service';
import { RatingController } from './rating.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rating } from './entities/rating.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Rating, Organization]), // Register the Organization entity
  ],
  controllers: [RatingController],
  providers: [RatingService],
})
export class RatingModule {}
