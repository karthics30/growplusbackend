import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateAssetDto {
  @ApiPropertyOptional({
    description: 'The ID of the employee associated with the asset.',
  })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({
    description: 'The ID of the employee associated with the asset.',
  })
  @IsOptional()
  @IsInt()
  empId?: number;

  @ApiPropertyOptional({ description: 'The name of the asset.' })
  @IsOptional()
  @IsString()
  assetName?: string;

  @ApiPropertyOptional({ description: 'The type of the asset.' })
  @IsOptional()
  @IsString()
  assetType?: string;

  @ApiPropertyOptional({ description: 'The serial number of the asset.' })
  @IsOptional()
  @IsString()
  serialNumber?: string;

  @ApiPropertyOptional({ description: 'The current status of the asset.' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'The date when the asset was given out.',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  givenOn?: Date;

  @ApiPropertyOptional({
    description: 'The date when the asset was returned.',
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  returnedOn?: Date;

  @ApiPropertyOptional({
    description: 'update the data by giving the value',

    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  id: number; // Include id here
}
