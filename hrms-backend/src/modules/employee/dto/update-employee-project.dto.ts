import { IsArray, IsInt, IsNotEmpty } from 'class-validator';

export class UpdateEmployeeProjectDto {
  @IsInt()
  @IsNotEmpty()
  projectId: number; // The ID of the project you want to assign to employees

  @IsArray()
  @IsNotEmpty()
  @IsInt({ each: true })
  employeeIds: number[]; // The list of employee IDs to be updated with the new project
}
