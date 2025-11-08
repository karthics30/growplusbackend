import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Column } from 'typeorm';

export class UpdateCandidateStatusDto {
  @ApiProperty({ description: 'ID of the candidate application', example: 1 })
  @IsNotEmpty()
  id: number;

  @ApiProperty({ description: 'Status of the application', required: true })
  @IsNotEmpty()
  @IsString()
  status: string; // Required for status updates

  @ApiProperty({
    description: 'Date of the scheduled interview',
    required: false,
    type: String,
    format: 'date-time',
  })
  @IsOptional() // Make this field optional
  interviewDate?: string; // Optional field for interview date

  @IsOptional()
  @IsString()
  comments?: string; // Optional, defaults to "submitted"

  @IsOptional()
  @IsString()
  joiningDate: string;

  @IsOptional()
  @IsString()
  expireDate: string;

  @IsOptional()
  @IsString()
  ctc: string;

  @IsOptional()
  @IsString()
  reason: string;
}
