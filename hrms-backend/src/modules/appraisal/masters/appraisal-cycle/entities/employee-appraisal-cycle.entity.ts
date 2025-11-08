import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Employee } from 'modules/employee/entities/employee.entity';
import { AppraisalCycle } from './appraisal-cycle.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';

@Entity({ schema: 'master', name: 'employeeAppraisalCycle' })
export class EmployeeAppraisalCycle {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, (employee) => employee.employeeAppraisalCycles)
  @JoinColumn({ name: 'employeeId' }) // The foreign key column for Employee
  employee: Employee;

  @ManyToOne(() => AppraisalCycle)
  @JoinColumn({ name: 'appraisalCycleId' }) // The foreign key column for AppraisalCycle
  appraisalCycle: AppraisalCycle;

  @ManyToOne(() => Employee, (employee) => employee.id, { nullable: true })
  @JoinColumn({ name: 'reviewer_id' }) // Explicitly define the foreign key column
  reviewer: Employee;

  @ManyToOne(() => Department, (department) => department.id)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column({ default: true }) // Marked as true by default
  isActive: boolean; // Add isActive column

  @Column({ type: 'varchar', length: 50, default: 'pending' })
  status: string; // Default to "pending", can be "in-progress", "completed", etc.

  @Column({ type: 'float', nullable: true })
  rating: number;

  @Column({ type: 'boolean', default: false })
  managerCanRate: boolean;
}
