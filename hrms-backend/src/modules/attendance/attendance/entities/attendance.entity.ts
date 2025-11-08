import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'employees', name: 'attendance' })
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  emp_id: number;

  @ManyToOne(() => Employee, (employee) => employee.id)
  @JoinColumn({ name: 'emp_id' })
  employee: Employee;

  @Column({ type: 'timestamp', nullable: true })
  check_in_time: Date;

  @Column({ type: 'timestamp', nullable: true })
  check_out_time: Date;

  @Column({ type: 'text', nullable: true, default: 'Present' })
  status: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  // Add organizationId as a foreign key to the organization table
  @ManyToOne(() => Organization, (attendance) => attendance.employee)
  organizationId: Organization;
}
