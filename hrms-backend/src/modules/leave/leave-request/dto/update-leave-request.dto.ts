import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateLeaveRequestDto {
  @ApiProperty({
    description: 'Status of the leave request',
    example: 'approved',
    required: false,
    enum: ['pending', 'approved', 'rejected'], // Enumerate possible values
  })
  @IsOptional()
  @IsIn(['pending', 'approved', 'rejected'])
  readonly status?: string;

  @IsOptional()
  @IsNumber()
  id: number;

  @ApiProperty({
    description: 'Comments from the manager regarding the leave request',
    example: 'Approved for vacation leave.',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly managerComments?: string;
}
