import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsBoolean } from 'class-validator';

export class UpdateRequirementDto {
  @ApiProperty({
    description: 'Requirement ID',
    example: '1',
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Department name (optional)',
    example: 'HR',
    required: false,
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({
    description: 'Designation name (optional)',
    example: 'Software Engineer',
    required: false,
  })
  @IsOptional()
  @IsString()
  designation?: string;

  @ApiProperty({
    description: 'Number of posts (optional)',
    example: '5',
    required: false,
  })
  @IsOptional()
  @IsString()
  numberOfPosts?: string;

  @ApiProperty({
    description: 'Last date of registration (optional)',
    example: '2024-12-31',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  lastDateOfRegistration?: Date;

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
    description: 'Work experience required (optional)',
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
    example: 'closed',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;
}
