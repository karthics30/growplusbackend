import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateProjectDto {
  @ApiProperty({
    description: 'id of the project want to delete or deactivate',
    example: '1',
  })
  @IsNotEmpty()
  @IsNumber()
  id: number;

  @ApiProperty({
    description: 'Project name',
    example: 'HRMS',
  })
  @IsOptional()
  @IsString()
  projectTitle: string;

  @ApiProperty({
    description: 'Project name',
  })
  @IsOptional()
  @IsNumber()
  projectManagerId: number;

  @ApiProperty({
    description: 'Start Date',
    example: '11-12-2024',
  })
  @IsOptional()
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'Start Date',
    example: '11-19-2024',
  })
  @IsOptional()
  @IsDateString()
  endDate: string;
}
