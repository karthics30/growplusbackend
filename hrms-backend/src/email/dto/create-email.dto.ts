// src/email/dto/create-email.dto.ts

import { IsEmail, IsNotEmpty } from 'class-validator';

export class CreateEmailDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;
}
