// src/users/dto/get-id-by-email.dto.ts
import { IsEmail, IsNotEmpty } from 'class-validator';

export class GetIdByEmailDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;
}
