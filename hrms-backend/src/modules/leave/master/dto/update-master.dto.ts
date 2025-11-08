import { IsBoolean, IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMasterDTO {
  @ApiProperty({ description: 'ID of the leave type to update' })
  @IsNumber()
  id: number;

  @ApiProperty({ description: 'Name of the leave type' })
  @IsOptional()
  name: string;

  @ApiProperty({ description: 'Type of leave' })
  @IsOptional()
  type: string;

  @ApiProperty({
    description:
      'Indicates if the leave is applicable for all or specific employees',
  })
  @IsOptional()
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
  @IsOptional()
  leaveCyclePeriod: string; // 'yearly' or 'monthly'

  @ApiProperty({ description: 'Number of leaves allotted' })
  @IsOptional()
  leaveCount: number;

  @ApiProperty({ description: 'Soft delete indicator', default: true })
  @IsBoolean()
  isActive: boolean;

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
}
