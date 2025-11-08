import { AppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/appraisal-cycle.entity';
import { Goal } from 'modules/appraisal/masters/appraisal-goals/entities/appraisal-goal.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'appraisal', name: 'selfAppraisal' })
export class SelfAppraisal {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, (employee) => employee.selfAppraisal)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => AppraisalCycle, (goal) => goal.selfAppraisal)
  @JoinColumn({ name: 'appraisal_id' })
  appraisal: AppraisalCycle;

  @ManyToOne(() => Role, (role) => role.selfAppraisal)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => Goal, (role) => role.selfAppraisal)
  @JoinColumn({ name: 'goal_id' })
  goal: Goal;

  @Column({ nullable: true })
  rating: number;

  @Column({ nullable: true })
  feedback: string;

  @CreateDateColumn()
  created_on: Date;

  @UpdateDateColumn()
  updated_on: Date;

  @Column({ default: 'pending' })
  status: string;

  @CreateDateColumn({ type: 'date', default: () => 'CURRENT_DATE' })
  createdOn: Date;
}
