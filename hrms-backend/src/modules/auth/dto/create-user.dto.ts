import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ description: 'username' })
  @IsString()
  username: string;
  @ApiProperty({ description: 'password' })
  @IsString()
  password: string;
  @ApiProperty({ description: 'email' })
  @IsEmail()
  @IsOptional()
  email: string;

  @IsNumber()
  @IsOptional()
  roleId: number;
}
