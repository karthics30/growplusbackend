import { IsArray, IsInt, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RemoveEmployeeDto {
  @ApiProperty({
    description: 'The ID of the employee to remove from the appraisal cycle',
  })
  @IsInt({ each: true })
  @IsArray() // Ensures that it is an array if provided
  employeeId?: number[] | number;

  @ApiProperty({
    description:
      'The ID of the appraisal cycle from which to remove the employee',
  })
  @IsNumber()
  appraisalCycleId: number;
}
