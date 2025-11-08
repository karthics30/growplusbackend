import { Employee } from 'modules/employee/entities/employee.entity';
import { Project } from 'modules/project/projects/entities/project.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
} from 'typeorm';

@Entity({ schema: 'organizations', name: 'team' })
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Project, (project) => project.team)
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @ManyToOne(() => Employee, (employee) => employee.team)
  @JoinColumn({ name: 'empId' })
  employee: Employee;

  @ManyToOne(() => Designation, (designation) => designation.team)
  @JoinColumn({ name: 'DesginationId' })
  designation: Designation;

  @Column()
  points: number;
}
