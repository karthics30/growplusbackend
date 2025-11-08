import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsDate, IsInt, IsOptional, IsString } from 'class-validator';
import { CreateAttendanceDto } from './create-attendance.dto';

export class UpdateAttendanceDto extends PartialType(CreateAttendanceDto) {
  @ApiProperty({
    description: 'Employee ID (optional)',
    example: 1,
    required: false,
  })
  @IsInt()
  @IsOptional()
  emp_id?: number;

  @ApiProperty({
    description: 'Check-out time (optional)',
    example: '2024-11-06T17:00:00Z',
    required: false,
  })
  @IsDate()
  @IsOptional()
  check_out_time?: Date;

  @ApiProperty({
    description: 'End-of-day notes (optional)',
    example: 'Completed assigned tasks and attended team meeting.',
    required: false,
  })
  @IsString()
  @IsOptional()
  status?: string;
}
