import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsJSON,
  IsInt,
} from 'class-validator';

export class CreateAnnouncementDto {
  @ApiProperty({
    description: 'The title of the announcement',
    example: 'System Maintenance Scheduled',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'The description of the announcement',
    example: 'The HRMS will be undergoing maintenance from 10 PM to 12 AM.',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'The target audience for the announcement',
    example: { departmentIds: [1, 2], roleIds: [3, 4] },
  })
  @IsNotEmpty()
  targetAudience: { departmentIds?: number[]; roleIds?: number[] };

  @ApiProperty({
    description: 'The priority of the announcement',
    example: 'high',
    enum: ['low', 'medium', 'high'],
    required: false,
  })
  @IsEnum(['low', 'medium', 'high'])
  @IsOptional()
  priority?: 'low' | 'medium' | 'high';

  @ApiProperty({
    description: 'Organization Id',
    example: '67',
  })
  @IsInt()
  @IsNotEmpty()
  organizationId: number;
}
