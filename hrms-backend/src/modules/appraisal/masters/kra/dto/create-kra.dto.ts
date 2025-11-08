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

export class CreateKraDto {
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
