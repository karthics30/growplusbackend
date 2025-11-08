import { Transform } from 'class-transformer';
import {
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
  IsInt,
} from 'class-validator';

export class UpdateAppraisalGoalDto {
  @IsInt()
  id: number;

  @IsOptional()
  @IsString()
  title?: string; // Specific

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  designationId?: number;

  @IsOptional()
  @IsNumber()
  departmentId?: number; // Change associated appraisal
}
