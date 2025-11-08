import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateAppraisalCycleStatusDto {
  @ApiProperty({
    description: 'Employee ID',
    type: Number,
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  employeeId: number;

  @ApiProperty({
    description: 'Appraisal Cycle ID',
    type: Number,
    example: 101,
  })
  @IsInt()
  @IsNotEmpty()
  appraisalCycleId: number;

  @ApiProperty({
    description: 'New Status of the Appraisal Cycle',
    type: String,
    example: 'in-progress',
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({
    description: 'Rating for the employee',
    example: 4.2, // Updated example to show decimal values
  })
  @IsNumber({}, { message: 'Rating must be a number' }) // Accepts both whole numbers & decimals
  @IsOptional()
  rating?: number;
}
