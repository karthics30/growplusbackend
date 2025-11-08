// update-appraisal-cycle.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsDate,
  IsOptional,
  IsInt,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsNotEmpty,
} from 'class-validator';

class FileMetadataDto {
  @ApiProperty({ description: 'ID of the file', required: false })
  @IsInt()
  @IsOptional()
  id?: number;

  @ApiProperty({ description: 'Path or URL of the file' })
  @IsString()
  @IsNotEmpty()
  filePath: string;

  @ApiProperty({ description: 'Date when the file was uploaded' })
  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  uploadedAt: Date;
}

export class UpdateAppraisalCycleDto {
  @IsInt()
  @Transform(({ value }) => Number(value), { toClassOnly: true }) // Transform the value to a number
  id: number;

  @ApiPropertyOptional({ description: 'Name of the appraisal cycle' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Start date of the appraisal cycle' })
  @Type(() => Date) // Ensures that the value is transformed into a Date instance
  startDate: Date;

  @ApiPropertyOptional({ description: 'End date of the appraisal cycle' })
  @Type(() => Date) // Ensures that the value is transformed into a Date instance
  endDate: Date;

  @ApiPropertyOptional({
    description: 'Who the cycle is applicable to (e.g., department name)',
  })
  @IsOptional()
  applicableTo?: string;

  @ApiPropertyOptional({
    description: 'The duration of the cycle (quarterly, yearly, etc.)',
  })
  @IsOptional()
  cycleDuration?: string;

  @ApiPropertyOptional({
    description: 'Status of the cycle (active, inactive)',
  })
  @IsOptional()
  cycleStatus?: string;

  @ApiPropertyOptional({
    description: 'Organization ID to which the cycle belongs',
  })
  @IsOptional()
  organizationId: number;

  @ApiPropertyOptional({
    description: 'Department ID to which the cycle belongs',
  })
  @IsOptional()
  department: number;

  @IsOptional()
  addAllEmployee: boolean;

  @IsOptional()
  selfAppraisal: boolean;

  @IsOptional()
  managerRate: boolean;

  @ApiProperty({
    description: 'Files related to self-appraisal',
    type: [FileMetadataDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FileMetadataDto)
  @IsOptional()
  fileName?: FileMetadataDto[]; // Changed to match the field name

  @ApiProperty({
    description: 'Status of the cycle (active, inactive)',
  })
  @IsOptional()
  status: string;

  @ApiProperty({
    description: 'Status of the cycle (active, inactive)',
  })
  @IsOptional()
  updatedBy: number;
}
