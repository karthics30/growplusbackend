import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  Max,
  IsInt,
  IsBoolean,
} from 'class-validator';
import { Employee } from 'modules/employee/entities/employee.entity';
import { AppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/appraisal-cycle.entity';

export class CreateEmployeeAppraisalGoalDto {
  @ApiProperty({ description: 'Name of the goal', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  goalName: string;

  @ApiProperty({ description: 'Goal start date in YYYY-MM-DD format' })
  @IsDateString()
  startDate: Date;

  @ApiProperty({ description: 'Goal due date in YYYY-MM-DD format' })
  @IsDateString()
  dueDate: Date;

  @ApiProperty({
    description: 'Priority of the goal',
    enum: ['Low', 'Medium', 'High'],
    required: false,
  })
  @IsEnum(['Low', 'Medium', 'High'])
  @IsOptional()
  priority?: string;

  @ApiProperty({ description: 'Description of the goal', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Weightage for the goal, in percentage' })
  @Min(0)
  @Max(100)
  @IsOptional()
  weightage?: number;

  @ApiProperty({ description: 'Progress of the goal, from 0 to 100' })
  @Min(0)
  @Max(100)
  progress: number;

  @ApiProperty({ description: 'Employee ID', type: Number })
  @IsInt()
  employeeId: number;

  @ApiProperty({ description: 'Is Mandatory', type: Boolean })
  @IsBoolean()
  mandatory: boolean;

  @ApiProperty({ description: 'Appraisal cycle ID', type: Number })
  @IsInt()
  appraisalId: number;

  @ApiProperty({ description: 'Appraisal Goal ID', type: Number })
  @IsInt()
  goalId: number;

  @ApiProperty({ description: 'KRA ID', required: false, type: Number })
  @IsOptional()
  @IsInt()
  kraId?: number; // Make kraId option
}
