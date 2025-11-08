import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Team } from 'modules/project/team/entities/team.entity';
import { Timesheet } from 'modules/timesheet/timesheet/entities/timesheet.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'organizations', name: 'projects' })
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToMany(() => Team, (team) => team.project)
  team: Team[];

  @OneToMany(() => Timesheet, (timesheet) => timesheet.project)
  project: Timesheet[];

  @Column()
  projectTitle: string;

  @ManyToOne(() => Employee, (employee) => employee.id)
  projectManagerId: Employee;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;

  @Column({ default: true })
  isActive: Boolean;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAte: Date;

  // Add organizationId as a foreign key to the organization table
  @ManyToOne(() => Organization, (organization) => organization.employee)
  organizationId: Organization;
}
