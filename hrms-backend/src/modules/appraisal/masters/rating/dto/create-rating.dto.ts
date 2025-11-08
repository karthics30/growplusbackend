import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class CreateRatingDto {
  @ApiProperty({
    description: 'Rating Number',
    example: '1',
  })
  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value)) // Convert value to a number
  ratingNumber: number;

  @ApiProperty({
    description: 'Rating Description',
    example: 'Good',
  })
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'ID of the organization related to the appraisal ',
    example: 202,
  })
  @IsNumber()
  organizationId?: number;
}
