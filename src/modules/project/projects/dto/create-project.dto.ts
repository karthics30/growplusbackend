import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({
    description: 'Project name',
    example: 'HRMS',
  })
  @IsNotEmpty()
  @IsString()
  projectTitle: string;

  @ApiProperty({
    description: 'Project Manager Id (Employee ID)',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  projectManagerId: number;

  @ApiProperty({
    description: 'Organization Id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  organizationId: number;

  @ApiProperty({
    description: 'Start Date of the Project',
    example: '2024-12-01',
  })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'End Date of the Project',
    example: '2024-12-31',
  })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;
}
