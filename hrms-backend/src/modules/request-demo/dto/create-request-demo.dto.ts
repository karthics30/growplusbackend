import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateRequestDemoDto {
  @ApiProperty({
    example: 'Rajendra Prasad',
    description: 'Full name of the requester',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'rajendra@example.com',
    description: 'Email of the requester',
  })
  @IsString()
  email: string;

  @ApiProperty({ example: 'Taloraa HRMS', description: 'Company Name' })
  @IsString()
  companyName: string;

  @ApiProperty({
    example: 'I want a demo.',
    description: 'Optional message from the requester',
    required: false,
  })
  @IsString()
  message?: string;

  @ApiProperty({
    example: '+91 89797 87689',
    description: 'Optional message from the requester',
    required: false,
  })
  @IsString()
  phoneNumber?: string;
}

export class CreateNewsletterDto {
  @ApiProperty({
    example: 'rajendra@example.com',
    description: 'Email of the requester',
  })
  @IsString()
  email: string;
}
