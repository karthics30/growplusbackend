import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMasterDTO {
  @ApiProperty({ description: 'Name of the leave type' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Type of leave' })
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description:
      'Indicates if the leave is applicable for all or specific employees',
  })
  @IsBoolean()
  applicableForAllEmployees: boolean;

  @ApiProperty({ description: 'applicableFor' })
  @IsOptional()
  applicableFor: string;

  @ApiProperty({
    description: 'Department applicable for the leave type',
    required: false,
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({
    description: 'Designation applicable for the leave type',
    required: false,
  })
  @IsOptional()
  @IsString()
  designation?: string;

  @ApiProperty({
    description: 'Location applicable for the leave type',
    required: false,
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: 'Leave cycle period (yearly or monthly)' })
  @IsNotEmpty()
  leaveCyclePeriod: string; // 'yearly' or 'monthly'

  @ApiProperty({ description: 'Number of leaves allotted' })
  @IsNumber()
  leaveCount: number;

  @ApiProperty({ description: 'Soft delete indicator', default: true })
  @IsBoolean()
  isActive: boolean; // Soft delete indicator

  @ApiProperty({ description: 'Roll over indicator', default: false })
  @IsBoolean()
  @IsOptional()
  rollOver: boolean;

  @ApiProperty({
    description: 'Maximum Roll Over Accumulation Count',
    default: true,
  })
  @IsOptional()
  @IsNumber()
  rollOverCount: number;

  @ApiProperty({ description: 'Organization Id' })
  @IsNumber()
  organizationId: number;
}
