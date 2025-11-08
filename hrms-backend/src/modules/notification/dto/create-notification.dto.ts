import {
  IsOptional,
  IsNumber,
  IsString,
  ValidateIf,
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Routes } from '../entities/notification.entity';

export class CreateNotificationDto {
  @ApiPropertyOptional({
    description:
      'ID of the employee to send the notification to. Required if roleId and departmentId are not provided.',
    example: 101,
  })
  @IsOptional()
  @ValidateIf((o) => !o.roleId && !o.departmentId)
  @IsNumber()
  employeeId?: number; // Notification for a specific employee

  @ApiPropertyOptional({
    description:
      'ID of the role to send the notification to. Required if employeeId and departmentId are not provided.',
    example: 5,
  })
  @IsOptional()
  @ValidateIf((o) => !o.employeeId && !o.departmentId)
  @IsNumber()
  roleId?: number; // Notification for a specific role

  @ApiPropertyOptional({
    description:
      'ID of the department to send the notification to. Required if employeeId and roleId are not provided.',
    example: 2,
  })
  @IsOptional()
  @ValidateIf((o) => !o.employeeId && !o.roleId)
  @IsNumber()
  departmentId?: number; // Notification for a specific department

  @ApiProperty({
    description: 'Title of the notification.',
    example: 'New Policy Update',
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Content of the notification.',
    example: 'Please review the updated policy document.',
  })
  @IsString()
  content: string;

  @ApiPropertyOptional({
    description: 'Route associated with the notification (if applicable).',
    enum: Routes, // Add Enum type for routes
    example: Routes.DASHBOARD,
  })
  @IsEnum(Routes)
  @IsNotEmpty()
  route: Routes; // Ensure route is required and validated
}
