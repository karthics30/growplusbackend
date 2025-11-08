// // create-self-appraisal.dto.ts
// import { ApiProperty } from '@nestjs/swagger';
// import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';

// export class CreateSelfAppraisalDto {
//   @ApiProperty({ description: 'ID of the employee', example: 1 })
//   @IsNotEmpty()
//   @IsNumber()
//   employee: { id: number };

//   @ApiProperty({ description: 'ID of the appraisal cycle', example: 2 })
//   @IsNotEmpty()
//   @IsNumber()
//   appraisal: { id: number };

//   @ApiProperty({ description: 'ID of the role', example: 3 })
//   @IsNotEmpty()
//   @IsNumber()
//   role: { id: number };

//   @ApiProperty({ description: 'ID of the goal', example: 3 })
//   @IsNotEmpty()
//   @IsNumber()
//   goal: { id: number };

//   @ApiProperty({ description: 'Rating given by the employee', example: 4.5 })
//   @IsNotEmpty()
//   @IsNumber()
//   @Min(1)
//   @Max(5)
//   rating: number;

//   @ApiProperty({
//     description: 'Feedback provided by the employee',
//     example: 'Excellent experience',
//   })
//   @IsNotEmpty()
//   @IsString()
//   feedback: string;
// }

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateSelfAppraisalDto {
  @ApiProperty({ description: 'ID of the employee', example: 1 })
  @IsNotEmpty()
  @IsNumber()
  employeeId: number; // changed from `employee: { id: number }` to `employeeId: number`

  @ApiProperty({ description: 'ID of the appraisal cycle', example: 2 })
  @IsNotEmpty()
  @IsNumber()
  appraisalId: number; // changed from `appraisal: { id: number }` to `appraisalId: number`

  @ApiProperty({ description: 'ID of the role', example: 3 })
  @IsNotEmpty()
  @IsNumber()
  roleId: number; // changed from `role: { id: number }` to `roleId: number`

  @ApiProperty({ description: 'ID of the goal', example: 3 })
  @IsNotEmpty()
  @IsNumber()
  goalId: number; // changed from `goal: { id: number }` to `goalId: number`

  @ApiProperty({ description: 'Rating given by the employee', example: 4.5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    description: 'Feedback provided by the employee',
    example: 'Excellent experience',
  })
  @IsString()
  feedback: string;
}
