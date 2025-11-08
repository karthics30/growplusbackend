import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class DeleteDepartment {
  @ApiProperty({
    description: 'The ID of the department to deactivate',
    example: 1,
  })
  @IsNumber()
  id: number;
}

export class DeleteRequirement {
  @ApiProperty({
    description: 'The ID of the Requirement type to deactivate',
    example: 1,
  })
  @IsNumber()
  id: number;
}

export class DeleteDesignation {
  @ApiProperty({
    description: 'The ID of the Designation type to deactivate',
    example: 1,
  })
  @IsNumber()
  id: number;
}
