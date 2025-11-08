import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsNumber, IsString } from 'class-validator';

export class CreateInventoryDto {
  @ApiProperty({ description: 'Name of the asset' })
  @IsString()
  assetName: string;

  @ApiProperty({ description: 'Make of the asset' })
  @IsString()
  make: string;

  @ApiProperty({ description: 'Model of the asset' })
  @IsString()
  model: string;

  @ApiProperty({ description: 'Vendor of the asset' })
  @IsString()
  vendor: string;

  @ApiProperty({ description: 'Date of purchase' })
  @IsDate()
  @Type(() => Date) // Use the Type decorator to transform the string to a Date
  dateOfPurchase: Date;

  // @ApiProperty({ description: 'Status of the asset' })
  // @IsString()
  // status: string;

  @ApiProperty({ description: 'Serial number of the asset' })
  @IsString()
  serialNumber: string;

  @ApiProperty({ description: 'Price of the asset' })
  @IsNumber()
  price: number;

  @ApiProperty({ description: 'asset type id' })
  @IsNumber()
  assetTypeId: number;

  @ApiProperty({ description: 'Organization id' })
  @IsNumber()
  organizationId: number;
}
