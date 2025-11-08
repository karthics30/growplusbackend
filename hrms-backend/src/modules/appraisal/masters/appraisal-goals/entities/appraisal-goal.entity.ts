import { EmployeeAppraisalGoal } from 'modules/appraisal/employee-appraisal-goal/entities/employee-appraisal-goal.entity';
import { SelfAppraisal } from 'modules/appraisal/self-appraisal/entities/self-appraisal.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

export class AppraisalGoal {}
@Entity({ schema: 'master', name: 'goals' })
export class Goal {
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

  @ManyToOne(() => Designation, (designation) => designation.goals) // Updated field
  designation: Designation;

  @ManyToOne(() => EmployeeAppraisalGoal, (department) => department.goal) // Updated field
  goal: EmployeeAppraisalGoal;

  @OneToMany(() => SelfAppraisal, (self) => self.goal)
  selfAppraisal: SelfAppraisal[];

  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
