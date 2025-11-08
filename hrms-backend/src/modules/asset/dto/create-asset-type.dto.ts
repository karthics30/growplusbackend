import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsNumber, IsString } from 'class-validator';

export class CreateAssetTypeDto {
  @ApiProperty({ description: 'The name of the asset.' })
  @IsString()
  @IsString()
  assetName: string;

  @ApiProperty({ description: 'Description of the asset.' })
  @IsString()
  @IsString()
  assetDescription: string;

  @ApiProperty({ description: 'Organization Id' })
  @IsNumber()
  organizationId: number;
}
