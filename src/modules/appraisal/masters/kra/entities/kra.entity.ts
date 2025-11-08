import { EmployeeAppraisalGoal } from 'modules/appraisal/employee-appraisal-goal/entities/employee-appraisal-goal.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ schema: 'master', name: 'kra' })
export class Kra {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string; // Specific

  @Column({ nullable: true })
  description: string; // Specific

  @ManyToOne(() => Organization, (organization) => organization.goal)
  organization: Organization;

  @ManyToOne(() => Department, (department) => department.goals) // Updated field
  department: Department;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => EmployeeAppraisalGoal, (goal) => goal.kra)
  appraisalGoal: EmployeeAppraisalGoal[];
}
