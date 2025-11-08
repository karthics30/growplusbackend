import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateComplaintDto {
  @ApiProperty({
    description: 'Name of the compliant',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  compliantName: string;

  @ApiProperty({
    description: 'Description of the complaint',
    example: 'Late response from HR',
  })
  @IsString()
  @IsNotEmpty()
  complaintsDescription: string;

  @ApiProperty({
    description: 'Who closed the complaint (optional)',
    example: 'HR Manager',
    required: false,
  })
  @IsOptional()
  @IsString()
  closedBy?: string;

  @ApiProperty({
    description: 'Is the complaint active?',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    description: 'Employee ID of the creator',
    example: 123,
  })
  @IsString()
  createdBy: string;

  @ApiProperty({
    description: 'Employee ID of the creator',
    example: 123,
  })
  @IsInt()
  empId: number;

  @ApiProperty({
    description: 'Organization ID of the creator',
    example: 123,
  })
  @IsInt()
  organizationId: number;
}
