// dto/update-license.dto.ts
import {
  IsString,
  IsDateString,
  IsBoolean,
  IsArray,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class UpdateLicenseDto {
  @IsNumber()
  id: number;

  @IsString()
  @IsOptional()
  name: string;

  @IsNumber()
  period: number;

  @IsNumber()
  numberOfEmployees: number;

  @IsNumber()
  rate: number;

  @IsBoolean()
  isActive: boolean;

  @IsArray()
  @IsNumber({}, { each: true })
  moduleIds: number[];
}
