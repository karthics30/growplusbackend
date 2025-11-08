import { IsDateString } from 'class-validator';
import { AppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/appraisal-cycle.entity';
import { Goal } from 'modules/appraisal/masters/appraisal-goals/entities/appraisal-goal.entity';
import { Kra } from 'modules/appraisal/masters/kra/entities/kra.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ schema: 'appraisal', name: 'employeeAppraisalGoal' })
export class EmployeeAppraisalGoal {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  goalName: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'varchar', length: 50, nullable: true })
  priority: string; // e.g., Low, Medium, High

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  weightage: number; // For percentage, you can use a decimal value (e.g., 20.00 for 20%)

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  kraWeightage: number; // For percentage, you can use a decimal value (e.g., 20.00 for 20%)

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  progress: number; // e.g., a value from 0 to 100 indicating progress

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Employee, (employee) => employee.employeeGoal)
  employee: Employee;

  @ManyToOne(() => AppraisalCycle, (employee) => employee.employeeGoal)
  appraisal: AppraisalCycle;

  @ManyToOne(() => Goal, (employee) => employee.goal)
  goal: Goal;

  @ManyToOne(() => Kra, (kra) => kra.appraisalGoal)
  kra: Kra;

  // Add status and status details columns
  @Column({ nullable: true, default: 'pending' })
  status: string;

  @Column({ type: 'boolean', default: false })
  mandatory: boolean;

  @Column({ type: 'json', nullable: true })
  comments: {
    id: number; // Sequential ID for status updates
    details: string; // Additional details about the status
    time: string; // Timestamp for the update
    employeeId: number; // ID of the employee who updated the status
  }[];

  @Column('json', { nullable: true })
  fileName: { id: number; pathName: string; createdAt: string }[];
}
