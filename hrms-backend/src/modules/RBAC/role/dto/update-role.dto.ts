import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  Length,
  IsIn,
  IsInt,
  IsNumber,
} from 'class-validator';

export class UpdateRoleDto {
  name?: string;
  description?: string;
  activeFlag?: number;
}

export class UpdateRoleStatusDto {
  @ApiProperty({ example: 1, description: 'ID of the role to be updated' })
  @IsNumber()
  id: number;

  @ApiProperty({
    example: 'enable',
    description: "Action to perform on role's status",
  })
  @IsString()
  action: string;
}
