// dto/create-license.dto.ts
import {
  IsString,
  IsDateString,
  IsBoolean,
  IsArray,
  IsNumber,
} from 'class-validator';

export class CreateLicenseDto {
  @IsString()
  name: string;

  @IsNumber()
  period: number;

  @IsNumber()
  numberOfEmployees: number;

  @IsNumber()
  rate: number;

  @IsArray()
  @IsNumber({}, { each: true })
  moduleIds: number[];
}
