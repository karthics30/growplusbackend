import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsInt,
  IsObject,
  IsDateString,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { PrimaryGeneratedColumn } from 'typeorm';

export class StatusDetailDto {
  @ApiProperty({
    description: 'Status of the goal',
    type: Number,
    required: false,
  })
  @IsOptional()
  @IsInt()
  id?: number; // Make id optional here, as it will be assigned in the backend

  @ApiProperty({ description: 'Details of the status', type: String })
  @IsString()
  @IsOptional() // Make it optional here
  details: string;

  @ApiProperty({
    description: 'Time when the status was updated',
    type: String,
  })
  @IsDateString()
  @IsOptional() // Make it optional here
  time: string;

  @ApiProperty({ description: 'Is Mandatory' })
  @IsOptional() // Make it optional here
  mandatory: boolean;

  @ApiProperty({
    description: 'Employee ID associated with the status',
    type: Number,
  })
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => {
    if (value && isNaN(value)) {
      return null; // Or handle this case accordingly
    }
    return value ? Number(value) : null;
  })
  employeeId?: number;
}

export class UpdateEmployeeAppraisalGoalDto {
  @ApiProperty({ description: 'Goal ID', type: Number })
  @Transform(({ value }) => Number(value), { toClassOnly: true }) // Transform to number
  id?: number;

  @ApiProperty({ description: 'Status of the goal', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: 'Details of the status', required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => StatusDetailDto)
  comments?: StatusDetailDto[];

  @ApiProperty({ description: 'Files associated with the goal' })
  fileName: { id: number; pathName: string; createdAt: string }[]; // Array of file objects

  @ApiProperty({ description: 'File IDs to delete' })
  @IsOptional()
  @Transform(
    ({ value }) => {
      // Transform the string into a JSON object (array)
      try {
        return JSON.parse(value);
      } catch (e) {
        return []; // Return an empty array if the string cannot be parsed
      }
    },
    { toClassOnly: true },
  )
  fileIdsToDelete?: { id: number; pathName: string; createdAt: string }[]; // Array of file IDs to delete
}
