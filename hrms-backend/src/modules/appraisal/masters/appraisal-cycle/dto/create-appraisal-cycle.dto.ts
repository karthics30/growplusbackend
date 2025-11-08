// create-appraisal-cycle.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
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

export class CreateAppraisalCycleDto {
  @ApiProperty({ description: 'Name of the appraisal cycle' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Start date of the appraisal cycle' })
  @IsDate()
  @Type(() => Date) // Ensures that the value is transformed into a Date instance
  startDate: Date;

  @ApiProperty({ description: 'End date of the appraisal cycle' })
  @IsDate()
  @Type(() => Date) // Ensures that the value is transformed into a Date instance
  endDate: Date;

  @ApiProperty({
    description: 'Who the cycle is applicable to (e.g., department name)',
  })
  @IsString()
  @IsNotEmpty()
  applicableTo: string;

  @ApiProperty({
    description: 'The duration of the cycle (quarterly, yearly, etc.)',
  })
  @IsString()
  @IsNotEmpty()
  cycleDuration: string;

  @ApiProperty({
    description: 'Status of the cycle (active, inactive)',
    required: false,
  })
  @IsString()
  @IsOptional()
  cycleStatus?: string;

  @ApiProperty({ description: 'Organization ID to which the cycle belongs' })
  @IsInt()
  @IsNotEmpty()
  organizationId: number;

  @ApiProperty({ description: 'Department ID to which the cycle belongs' })
  @IsInt()
  @IsNotEmpty()
  department: number;

  @IsBoolean()
  @IsOptional()
  addAllEmployee: boolean;

  @IsBoolean()
  @IsOptional()
  selfAppraisal: boolean;

  @IsBoolean()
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
}
