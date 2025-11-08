import { IsNotEmpty, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAttendanceStatusDto {
  @ApiProperty({
    description: 'The ID of the attendance record.',
    example: 1,
  })
  @IsNotEmpty()
  attendanceId: number;

  @ApiProperty({
    description: 'The status of the attendance (e.g., present, absent, etc.).',
    example: 'present',
  })
  @IsNotEmpty()
  status: string;

  @ApiProperty({
    description: 'The check-in time for the employee.',
    example: '2024-11-07T09:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  inTime?: string; // Use string for date-time fields

  @ApiProperty({
    description: 'The check-out time for the employee.',
    example: '2024-11-07T18:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  outTime?: string; // Use string for date-time fields

  @ApiProperty({
    description: "The total duration of the employee's attendance.",
    example: '2024-11-07T09:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  totalTimeDuration?: string; // Use string for date-time fields
}
