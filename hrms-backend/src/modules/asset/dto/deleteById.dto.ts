import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class DeleteAssetDto {
  @ApiProperty({
    description: 'The ID of the asset to deactivate',
    example: 1,
  })
  @IsNumber()
  id: number;
}

export class DeleteAssetTypeDto {
  @ApiProperty({
    description: 'The ID of the asset type to deactivate',
    example: 1,
  })
  @IsNumber()
  id: number;
}
