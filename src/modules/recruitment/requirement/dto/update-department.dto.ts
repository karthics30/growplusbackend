import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDepartmentDto {
  @ApiPropertyOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;


  @ApiPropertyOptional({
    description: 'update the data by giving the value',
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  id: number; // Include id here
}
