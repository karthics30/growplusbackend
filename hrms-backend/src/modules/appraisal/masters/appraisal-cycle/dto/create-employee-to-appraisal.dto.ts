// src/appraisal-cycle/dto/create-appraisal-cycle-employees.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateEmployeesToAppraisalDto {
  @ApiProperty({
    description: 'Array of Employee IDs',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsArray()
  @IsNotEmpty()
  employeeId: number[];

  @ApiProperty({
    description: 'Appraisal Cycle ID',
    type: Number,
    example: 101,
  })
  @IsInt()
  @IsNotEmpty()
  appraisalCycleId: number;

  @ApiProperty({
    description: 'Reviewer ID',
    type: Number,
    example: 101,
  })
  @IsInt()
  @IsOptional()
  reviewerId: number;

  @ApiProperty({
    description: 'Status of the employee appraisal',
    type: String,
    example: 'in-progress',
    default: 'pending',
  })
  @IsString()
  @IsOptional()
  status: string;
}
