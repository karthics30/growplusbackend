import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsOptional,
  IsString,
  IsBoolean,
  IsNumber,
} from 'class-validator';

export class CreateRequirementDto {
  @ApiProperty({
    description: 'Department name',
    example: 'HR',
  })
  @IsString()
  department: string;

  @ApiProperty({
    description: 'Designation name',
    example: 'Software Engineer',
  })
  @IsString()
  designation: string;

  @ApiProperty({
    description: 'Number of posts for the designation',
    example: '5',
  })
  @IsString()
  numberOfPosts: string;

  @ApiProperty({
    description: 'Last date of registration',
    example: '2024-12-31',
  })
  @IsDateString()
  lastDateOfRegistration: Date;

  @ApiProperty({
    description: 'Gender preference (optional)',
    example: 'Male',
    required: false,
  })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({
    description: 'Age preference (optional)',
    example: '25-35',
    required: false,
  })
  @IsOptional()
  @IsString()
  agePreference?: string;

  @ApiProperty({
    description: 'Required work experience (optional)',
    example: '3+ years',
    required: false,
  })
  @IsOptional()
  @IsString()
  workExperience?: string;

  @ApiProperty({
    description: 'Created by (optional)',
    example: 'Admin',
    required: false,
  })
  @IsOptional()
  @IsString()
  createdBy?: string;

  @ApiProperty({
    description: 'Is the requirement active? (optional)',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Status of the requirement (optional)',
    example: 'open',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({
    description: 'Organization id',
    example: '65',
  })
  @IsNumber()
  organizationId: number;
}
