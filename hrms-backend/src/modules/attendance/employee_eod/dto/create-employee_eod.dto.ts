import { ApiProperty } from '@nestjs/swagger';

export class CreateEmployeeEodDto {
  @ApiProperty({
    description: 'The task description for the Employee EOD (End of Day)',
    example: 'Task name or description', // Example to show in the Swagger UI
  })
  task: string;

  @ApiProperty({
    description: 'The time spent on the task in hours or minutes',
    example: 2, // Example to show in the Swagger UI
  })
  time: number;
  @ApiProperty({
    description: 'attendance_id',
    example: 2, // Example to show in the Swagger UI
  })
  attendance_id: number;
  @ApiProperty({
    description: 'emp_id',
    example: 2, // Example to show in the Swagger UI
  })
  emp_id: number;
}
