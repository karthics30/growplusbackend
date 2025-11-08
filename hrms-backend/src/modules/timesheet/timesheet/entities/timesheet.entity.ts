import { Employee } from 'modules/employee/entities/employee.entity';
import { Project } from 'modules/project/projects/entities/project.entity';
import { TimeSheetMaster } from 'modules/timesheet/timesheetmaster/entities/timesheetmaster.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';

@Entity({ schema: 'employees', name: 'timesheet' })
export class Timesheet {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date', nullable: true })
  date: Date;

  @Column({ nullable: true })
  task: string;

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => TimeSheetMaster, { nullable: true })
  @JoinColumn({ name: 'workTypeId' })
  workType: TimeSheetMaster;

  @Column({ nullable: true })
  workTypeId: number;

  @ManyToOne(() => Project, { nullable: true })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column({ nullable: true })
  projectId: number;

  @ManyToOne(() => Employee, { nullable: true })
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @Column({ nullable: true })
  employeeId: number;

  @Column({ type: 'decimal', nullable: true })
  time: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
