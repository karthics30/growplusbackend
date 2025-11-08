import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsArray,
  IsNotEmpty,
  IsEnum,
  IsNumber,
} from 'class-validator';

export class UpdateAnnouncementDto {
  @ApiProperty({
    description: 'ID of the announcement',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  id: number; // Make id required

  @ApiProperty({
    description: 'Title of the announcement',
    example: 'System Maintenance Scheduled',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Description of the announcement',
    example: 'The HRMS will be undergoing maintenance from 10 PM to 12 AM.',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Target audience for the announcement',
    example: { departmentIds: [1, 2], roleIds: [3, 4] },
    required: false,
  })
  @IsOptional()
  targetAudience?: {
    departmentIds?: number[];
    roleIds?: number[];
  };

  @ApiProperty({
    description: 'Priority of the announcement',
    example: 'high',
    required: false,
  })
  @IsOptional()
  @IsEnum(['low', 'medium', 'high'])
  priority?: 'low' | 'medium' | 'high';
}
