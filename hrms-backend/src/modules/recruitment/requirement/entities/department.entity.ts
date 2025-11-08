import { AppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/appraisal-cycle.entity';
import {
  AppraisalGoal,
  Goal,
} from 'modules/appraisal/masters/appraisal-goals/entities/appraisal-goal.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Notification } from 'modules/notification/entities/notification.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity({ schema: 'master', name: 'department' })
export class Department {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: '255' })
  department: string;

  @Column({ type: 'varchar', length: '255', nullable: true })
  description: string;

  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'date', default: () => 'CURRENT_DATE' })
  createdOn: Date;

  @ManyToOne(() => Organization, (organization) => organization.department)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;

  @OneToMany(
    () => AppraisalCycle,
    (appraisalCycle) => appraisalCycle.department,
  )
  appraisalCycle: AppraisalCycle[];

  @OneToMany(() => Employee, (employee) => employee.departmentid)
  employee: Employee[];

  @OneToMany(() => Goal, (goal) => goal.department)
  goals: Goal[];

  @OneToMany(() => Notification, (goal) => goal.department)
  notification: Notification[];
}
