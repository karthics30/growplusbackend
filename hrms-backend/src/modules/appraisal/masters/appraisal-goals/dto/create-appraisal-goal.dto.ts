import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAppraisalGoalDto {
  @ApiProperty({
    description: 'Title of the goal (specific)',
    example: 'Improve team collaboration',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'description of the goal (specific)',
    example: 'Improve team collaboration',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'designation of the goal (specific)',
    example: 'Improve team collaboration',
  })
  @IsNotEmpty()
  @IsNumber()
  designationId: number;

  @ApiPropertyOptional({
    description: 'ID of the organization related to the appraisal ',
    example: 202,
  })
  @IsOptional()
  @IsNumber()
  organizationId?: number;

  @ApiPropertyOptional({
    description: 'ID of the department related to the appraisal ',
    example: 202,
  })
  @IsOptional()
  @IsNumber()
  departmentId?: number;
}
