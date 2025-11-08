import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateDesignationDto {
  @ApiProperty({ description: 'The name of the designation.' })
  @IsString()
  @IsString()
  designation: string;

  @ApiProperty({ description: 'The name of the designation.' })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({ description: 'Organization Id' })
  @IsNumber()
  organizationId: number;
}
