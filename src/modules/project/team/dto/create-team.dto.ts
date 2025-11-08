import { IsArray, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({
    description: 'The ID of the project',
    example: 12,
  })
  @IsNumber()
  projectId: number;

  @ApiProperty({
    description: 'Array of employee IDs',
    example: [101, 103, 98],
    type: [Number],
  })
  @IsArray()
  employeeIds: number[];

  @ApiProperty({
    description: 'The ID of the designation (optional)',
    example: 5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  designationId?: number; // Optional designationId
}
