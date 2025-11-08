import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTimesheetDto {
  @ApiProperty({
    description: 'The date of the timesheet',
    example: '2024-11-17T12:21:42.257Z',
  })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({
    description: 'The task ID associated with the timesheet entry',
    example: '11',
  })
  @IsString()
  @IsNotEmpty()
  task: string;

  @ApiProperty({
    description: 'The description of the task',
    example: 'Description of the task',
    required: false, // Optional field
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'The type of work Id',
    example: '3',
    required: false, // Optional field
  })
  @IsOptional()
  @IsNumber()
  workTypeId?: number;

  @ApiProperty({
    description: 'The project Id',
    example: '2',
    required: false, // Optional field
  })
  @IsOptional()
  @IsNumber()
  projectId?: number;

  @ApiProperty({
    description: 'Employee Id',
    example: '2',
    required: false, // Optional field
  })
  @IsOptional()
  @IsNumber()
  employeeId?: number;

  @ApiProperty({
    description: 'Time spent on the task in hours',
    example: 1,
    required: false, // Optional field
  })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? null : value)) // Transform empty strings to null
  @IsNumber()
  time?: number;
}
