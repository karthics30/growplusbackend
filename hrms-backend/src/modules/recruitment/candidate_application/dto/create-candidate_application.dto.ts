import {
  IsNotEmpty,
  IsEmail,
  IsString,
  IsDate,
  IsMobilePhone,
  IsBoolean,
  IsOptional,
  IsNumber,
  IsNumberString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCandidateApplicationDto {
  @ApiProperty({ description: 'First name of the candidate' })
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: 'Last name of the candidate' })
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ description: 'Personal email of the candidate' })
  @IsEmail()
  personalEmail: string;

  @ApiProperty({ description: 'Mobile number of the candidate' })
  @IsNotEmpty()
  @IsString()
  mobileNumber: string;

  @ApiProperty({ description: 'Gender of the candidate' })
  @IsNotEmpty()
  gender: string;

  @ApiProperty({ description: 'Date of birth of the candidate' })
  @IsNotEmpty()
  @IsString()
  dateOfBirth: string;

  @ApiProperty({ description: 'Address of the candidate' })
  @IsNotEmpty()
  address: string;

  @ApiProperty({ description: 'City of the candidate' })
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'State of the candidate' })
  @IsNotEmpty()
  state: string;

  @ApiProperty({ description: 'Postal code of the candidate' })
  @IsNotEmpty()
  postalCode: string;

  @ApiProperty({ description: 'Country of the candidate' })
  @IsNotEmpty()
  country: string;

  @ApiProperty({ description: 'Work experience of the candidate' })
  @IsNotEmpty()
  workExperience: string;

  @ApiProperty({ description: 'Position applying for' })
  @IsNotEmpty()
  applyingFor: string;

  resume: string;

  @ApiProperty({
    description: 'Indicates if the application is active',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean; // Optional, defaults to true

  @ApiProperty({
    description:
      'Status of the application (e.g., "submitted", "under review", "accepted", "rejected")',
    default: 'submitted',
  })
  @IsOptional()
  @IsString()
  status?: string; // Optional, defaults to "submitted"

  @ApiProperty({
    description: 'Timestamp of when the application was created',
    example: '2024-10-17T12:00:00Z',
  })
  @IsOptional()
  @IsDate()
  createdOn?: Date; // Optional, to be set automatically

  @ApiProperty({
    description: 'ID of the requirement this application is related to',
  })
  @IsNotEmpty() // Make it required
  @IsNumberString() // because it comes as a string in multipart/form-data
  requirementId: number;

  @IsOptional()
  @IsString()
  comments?: string; // Optional, defaults to "submitted"

  @ApiProperty({
    description: 'Organization id',
    example: '65',
  })
  @IsNumberString()
  organizationId: number;
}
