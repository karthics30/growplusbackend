import { IsNotEmpty, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAttendanceStatusDto {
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
  statusType: string;

  @ApiProperty({
    description: 'The check-in time for the employee.',
    example: '2024-11-07T09:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  inTime: Date;

  @ApiProperty({
    description: 'The check-out time for the employee.',
    example: '2024-11-07T18:00:00.000Z',
  })
  @IsDateString()
  @IsOptional()
  outTime: Date;
}
