import { IsDate, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateAssetDto {
  @ApiProperty({
    description: 'The ID of the employee associated with the asset.',
  })
  @IsString()
  employeeId: string;

  @ApiProperty({
    description: 'The ID of the organization associated with the asset.',
  })
  @IsInt()
  organizationId: number;

  @ApiProperty({
    description: 'The ID of the Employee associated with the asset.',
  })
  @IsInt()
  empId: number;

  @ApiProperty({ description: 'The name of the asset.' })
  @IsString()
  assetName: string;

  @ApiProperty({ description: 'The type of the asset.' })
  @IsString()
  assetType: string;

  @ApiProperty({ description: 'The serial number of the asset.' })
  @IsString()
  serialNumber: string;

  @ApiProperty({ description: 'The current status of the asset.' })
  @IsString()
  status: string;

  @ApiProperty({ description: 'The date when the asset was given out.' })
  @IsDate()
  @Type(() => Date) // Use the Type decorator to transform the string to a Date
  givenOn: Date;

  @ApiProperty({
    description: 'The date when the asset was returned.',
    required: false,
  })
  @IsDate()
  @Type(() => Date) // Use the Type decorator to transform the string to a Date
  @IsOptional()
  returnedOn?: Date; // Make this optional if it might not be provided
}
