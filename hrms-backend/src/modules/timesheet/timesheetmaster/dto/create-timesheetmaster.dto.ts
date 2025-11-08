import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsInt } from 'class-validator';

export class CreateTimeSheetDto {
  @ApiProperty({
    description: 'The name of the timesheet',
    example: 'Project X Timesheet',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'A brief description of the timesheet',
    example: 'Timesheet for Project X development work',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'The organization ID the timesheet belongs to',
    example: 1,
  })
  @IsInt()
  orgId: number;
}
