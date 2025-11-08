import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDesignationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  designation?: string;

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

  @ApiProperty({ description: 'Organization Id' })
  @IsNumber()
  organizationId: number;
}
