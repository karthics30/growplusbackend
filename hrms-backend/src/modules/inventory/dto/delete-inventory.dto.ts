import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class DeleteInventoryDto {
  @ApiProperty({
    description: 'The ID of the Inventory to deactivate',
    example: 1,
  })
  @IsNumber()
  id: number;
}
