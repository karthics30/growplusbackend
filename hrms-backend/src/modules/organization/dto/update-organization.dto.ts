import { IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateOrganizationDto {
  @IsNotEmpty()
  @IsNumber()
  id: number; // Include id here

  @IsString()
  @IsOptional()
  name: string;

  @IsString()
  @IsOptional()
  district: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  landLineNumber?: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  logo?: string;

  // @IsNumber()
  // licenseId: number;

  // @IsNumber()
  // numberOfEmployees: number;
}
