import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCampaignDto {
  @IsNotEmpty()
  to: string | string[];

  @IsOptional()
  subject?: string;

  @IsOptional()
  text?: string;

  @IsOptional()
  templateName?: string;

  @IsOptional()
  templateData?: { [k: string]: any };

   // ✅ Add this field
  @IsNotEmpty()
  @IsString()
  campaignId: string;
}
