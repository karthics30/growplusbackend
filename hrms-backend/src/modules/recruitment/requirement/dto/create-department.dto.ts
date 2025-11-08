import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateDepartmentDto {
  @ApiProperty({ description: 'The name of the department.' })
  @IsString()
  department: string;

  @ApiProperty({ description: 'The name of the department.' })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({ description: 'Organization Id' })
  @IsNumber()
  organizationId: number;
}
