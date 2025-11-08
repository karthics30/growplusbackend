import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAssetTypeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assetDescription?: string;

  @ApiPropertyOptional({
    description: 'update the data by giving the value',

    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  id: number; // Include id here
}
