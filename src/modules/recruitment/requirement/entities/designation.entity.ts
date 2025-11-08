import {
  AppraisalGoal,
  Goal,
} from 'modules/appraisal/masters/appraisal-goals/entities/appraisal-goal.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Team } from 'modules/project/team/entities/team.entity';
import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity({ schema: 'master', name: 'designation' })
export class Designation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: '255' })
  designation: string;

  @Column({ type: 'varchar', length: '255', nullable: true })
  description: string;

  @Column({ type: 'bool', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'date', default: () => 'CURRENT_DATE' })
  createdOn: Date;

  @OneToMany(() => Team, (team) => team.designation)
  team: Team[];

  @ManyToOne(() => Organization, (organization) => organization.designation)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;

  @OneToMany(() => Employee, (employee) => employee.designationid)
  employee: Employee[];

  @OneToMany(() => Goal, (goal) => goal.designation)
  goals: Goal[];
}
