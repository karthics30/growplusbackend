import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsNumber,
  IsDate,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateLeaveRequestDto {
  @ApiProperty({ description: 'Type of leave' })
  @IsString()
  @IsNotEmpty()
  leaveType: string;

  @ApiProperty({ description: 'Start date of the leave', type: Date })
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : null))
  startDate: Date;

  @ApiProperty({ description: 'End date of the leave', type: Date })
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : null))
  endDate: Date;

  @ApiProperty({ description: 'Leave type', type: String })
  @IsOptional()
  type: string;

  @ApiProperty({ description: 'FN / AN', type: String })
  @IsOptional()
  fnan: string;

  @ApiProperty({ description: 'Date of the request', type: Date })
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : null)) // Transform to Date
  date: Date;

  @ApiProperty({ description: 'Compensate date for leave', type: Date })
  @IsOptional()
  @Transform(({ value }) => (value ? new Date(value) : null)) // Transform to Date
  compensateDate: Date;

  @ApiProperty({
    description: 'Status of the leave request',
    default: 'pending',
  })
  @IsString()
  @IsOptional()
  status?: string = 'pending';

  @ApiProperty({ description: 'Reason for leave', required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: 'Manager comments', required: false })
  @IsString()
  @IsOptional()
  managerComments?: string;

  @ApiProperty({ description: 'Is the leave request active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean = true;

  @ApiProperty({ description: 'Employee ID', example: 1 })
  @IsNumber()
  @IsNotEmpty()
  employeeId: number;

  @ApiProperty({ description: 'Master ID', example: 7 })
  @IsNumber()
  @IsNotEmpty()
  masterId: number;

  @ApiProperty({ description: 'Applied Leave Count' })
  @IsNumber()
  appliedLeaveCount: number;

  @ApiProperty({ description: 'Balance Count' })
  @IsNumber()
  balanceCount: number;

  @ApiProperty({ description: 'Organization Id' })
  @IsNumber()
  orgId: number;
}
