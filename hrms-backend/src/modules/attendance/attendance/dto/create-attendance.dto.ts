import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDate, IsInt, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateAttendanceDto {
  @ApiProperty({
    description: 'Employee ID',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  emp_id: number;

  @ApiProperty({
    description: 'Check-in time',
    example: '2024-11-06T09:00:00Z',
  })
  @IsDate()
  @IsNotEmpty()
  @Transform(({ value }) => new Date(value)) // Ensures proper transformation of string to Date
  check_in_time: Date;

  @ApiProperty({
    description: 'Organization Id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  organizationId: number;
}
