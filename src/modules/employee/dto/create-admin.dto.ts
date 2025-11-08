// create-admin.dto.ts
import { IsEmail, IsNotEmpty, IsNumber } from 'class-validator';

export class CreateAdminDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsNumber()
  orgId: number;

  @IsNumber()
  roleId: number;
}
