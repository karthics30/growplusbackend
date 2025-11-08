import {
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
  IsInt,
} from 'class-validator';

export class UpdateKraDto {
  @IsInt()
  id: number;

  @IsOptional()
  @IsString()
  title?: string; // Specific

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  departmentId?: number; // Change associated appraisal
}
