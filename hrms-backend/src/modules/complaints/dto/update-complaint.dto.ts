import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsInt,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateComplaintDto {
  @ApiProperty({
    description: 'The ID of the complaint to update',
    type: Number,
  })
  @IsInt()
  id: number; // The ID of the complaint to update

  @ApiProperty({
    description: 'Name of the compliant (optional)',
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  compliantName?: string;

  @ApiProperty({
    description: 'Description of the complaint (optional)',
    example: 'Late response from HR',
    required: false,
  })
  @IsOptional()
  @IsString()
  complaintsDescription?: string;

  @ApiProperty({
    description: 'Current status of the complaint (optional)',
    example: 'in progress',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string; // Allow updating the status as a string

  @ApiProperty({
    description: 'Who closed the complaint (optional)',
    example: 'HR Manager',
    required: false,
  })
  @IsOptional()
  @IsString()
  closedBy?: string;

  @ApiProperty({
    description: 'Is the complaint active? (optional)',
    example: false,
    required: false,
  })
  @ApiProperty({
    description: 'Timestamp of the last update (optional)',
    required: false,
  })
  @IsOptional()
  updatedOn?: Date; // Include this if you want to track the update time
}
