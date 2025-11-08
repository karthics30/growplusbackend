import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateInventoryDto {
  @ApiPropertyOptional({ description: 'Name of the asset' })
  @IsOptional()
  @IsString()
  assetName?: string;

  @ApiPropertyOptional({ description: 'Make of the asset' })
  @IsOptional()
  @IsString()
  make?: string;

  @ApiPropertyOptional({ description: 'Model of the asset' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Vendor of the asset' })
  @IsOptional()
  @IsString()
  vendor?: string;

  @ApiPropertyOptional({ description: 'Date of purchase' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateOfPurchase?: Date;

  @ApiPropertyOptional({ description: 'Status of the asset' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Serial number of the asset' })
  @IsOptional()
  @IsString()
  serialNumber?: string;

  @ApiPropertyOptional({ description: 'Price of the asset' })
  @IsOptional()
  @IsNumber(
    {},
    {
      message: 'price must be a number conforming to the specified constraints',
    },
  )
  price?: number;

  @ApiProperty({ description: 'Asset type id' })
  @IsOptional()
  @IsNumber({}, { message: 'assetTypeId must be a number' })
  assetTypeId?: number; // Make it optional if needed

  @IsNotEmpty()
  @IsNumber()
  id: number;
}
