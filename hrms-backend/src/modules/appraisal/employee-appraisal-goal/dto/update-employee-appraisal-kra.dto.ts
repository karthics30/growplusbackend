import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class UpdateEmployeeAppraisalKraDto {
  @ApiProperty({
    description: 'ID of the Employee Appraisal Goal',
    type: Number,
  })
  @IsInt()
  id: number;

  @ApiProperty({
    description: 'KRA ID',
    type: Number,
  })
  @IsInt()
  kraId: number;

  @ApiProperty({
    description: 'Weightage for the KRA in percentage',
    required: false,
  })
  @Min(0)
  @Max(100)
  @IsOptional()
  kraWeightage?: number;
}
