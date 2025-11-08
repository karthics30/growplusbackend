import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { EmployeeAppraisalCycle } from './employee-appraisal-cycle.entity';
import { Goal } from '../../appraisal-goals/entities/appraisal-goal.entity';
import { EmployeeAppraisalGoal } from 'modules/appraisal/employee-appraisal-goal/entities/employee-appraisal-goal.entity';
import { SelfAppraisal } from 'modules/appraisal/self-appraisal/entities/self-appraisal.entity';

@Entity({ schema: 'master', name: 'appraisalCycle' })
export class AppraisalCycle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'varchar', length: 50 })
  applicableTo: string;

  @Column({ type: 'varchar', length: 50 })
  cycleDuration: string;

  @Column({ type: 'varchar', nullable: true })
  cycleStatus: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  addAllEmployee: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_on: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_on: Date;

  @ManyToOne(() => Organization, (organization) => organization.appraisalCycle)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;

  @ManyToOne(() => Department, (organization) => organization.appraisalCycle)
  @JoinColumn({ name: 'department' })
  department: Department;

  @OneToMany(
    () => EmployeeAppraisalCycle,
    (employeeAppraisalCycle) => employeeAppraisalCycle.appraisalCycle,
  )
  employeeAppraisalCycles: EmployeeAppraisalCycle[];

  @OneToMany(
    () => EmployeeAppraisalGoal,
    (employeeAppraisalCycle) => employeeAppraisalCycle.appraisal,
  )
  employeeGoal: EmployeeAppraisalGoal[];

  @OneToMany(() => SelfAppraisal, (selfAppraisal) => selfAppraisal.appraisal)
  appraisal: SelfAppraisal[];

  @Column({ type: 'boolean', default: false })
  selfAppraisal: boolean;

  @Column({ type: 'boolean', default: false })
  managerRate: boolean;

  // Add a column for storing files
  @Column({ type: 'json', nullable: true })
  files: { id: number; filePath: string; uploadedAt: Date }[];

  @Column({ type: 'varchar', default: 'yet-to-start' })
  status: string;
}
