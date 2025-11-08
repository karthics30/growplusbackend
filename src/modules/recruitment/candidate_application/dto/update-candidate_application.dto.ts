import {
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsString,
  IsDate,
  IsMobilePhone,
  IsBoolean,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCandidateApplicationDto {
  @ApiProperty({ description: 'ID of the candidate application', example: 1 })
  @IsNotEmpty()
  id: number;

  @ApiProperty({ description: 'First name of the candidate', required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ description: 'Last name of the candidate', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    description: 'Personal email of the candidate',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  personalEmail?: string;

  @ApiProperty({
    description: 'Mobile number of the candidate',
    required: false,
  })
  @IsOptional()
  @IsString()
  mobileNumber?: string;

  @ApiProperty({ description: 'Gender of the candidate', required: false })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({
    description: 'Date of birth of the candidate',
    required: false,
  })
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @ApiProperty({ description: 'Address of the candidate', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'City of the candidate', required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ description: 'State of the candidate', required: false })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ description: 'Postal code of the candidate', required: false })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiProperty({ description: 'Country of the candidate', required: false })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Work experience of the candidate',
    required: false,
  })
  @IsOptional()
  @IsString()
  workExperience?: string;

  @ApiProperty({ description: 'Position applying for', required: false })
  @IsOptional()
  @IsString()
  applyingFor?: string;

  @ApiProperty({
    description: 'Resume of the candidate (file path or URL)',
    required: false,
  })
  @IsOptional()
  @IsString()
  resume?: string;

  @ApiProperty({
    description: 'Indicates if the application is active',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean; // Optional

  @ApiProperty({ description: 'Status of the application', required: false })
  @IsOptional()
  @IsString()
  status?: string; // Optional

  @ApiProperty({
    description: 'Timestamp of when the application was last updated',
    required: false,
  })
  @IsOptional()
  @IsDate()
  updatedOn?: Date; // Optional
}
