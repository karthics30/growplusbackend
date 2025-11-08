import { IsNotEmpty, IsString, IsEmail, IsOptional, IsInt, IsDateString } from 'class-validator';

export class BulkUserEmailDto {
  @IsString() @IsNotEmpty() businessname: string;
  @IsString() @IsNotEmpty() firstname: string;
  @IsString() @IsOptional() lastname?: string;
  @IsString() @IsOptional() username: string;
  @IsString() @IsNotEmpty() title: string;
  @IsEmail() @IsNotEmpty() email: string;
  @IsString() @IsOptional() countrycode?: string;
  @IsString() @IsOptional() workphone?: string;
  @IsString() @IsOptional() mobilecountrycode?: string;
  @IsString() @IsOptional() mobile?: string;
  @IsString() @IsNotEmpty() vertical?: string;
  @IsString() @IsNotEmpty() company?: string;
  @IsString() @IsOptional() endclient?: string;
  @IsString() @IsOptional() reportingmanager?: string;
  @IsString() @IsNotEmpty() country?: string;
  @IsString() @IsOptional() state?: string;
  @IsString() @IsOptional() city?: string;
  @IsString() @IsOptional() linkedin?: string;
  @IsString() @IsNotEmpty() source?: string;
  @IsString() @IsOptional() address?: string;
  @IsString() @IsOptional() notes?: string;
  @IsString() @IsOptional() updatedby?: string;
  @IsString() @IsOptional() leadstatus?: string;
  @IsOptional() outreachdate?: string;
}
interface FailedRow {
  rowNumber: number,
  reason: string,
  data: any
}

export class BulkUploadResponseDto {
  success?: number;
  failed?: number;
  errors?: string[];
  savedRecords?: BulkUserEmailDto[];
  failedRows: FailedRow[];
  failedCount: number;
  totalProcessed: number
}