import { IsInt, IsOptional } from 'class-validator';

export class UpdateRatingDto {
  @IsInt()
  id: number;

  @IsOptional()
  ratingNumber: number;

  @IsOptional()
  description: string;
}
