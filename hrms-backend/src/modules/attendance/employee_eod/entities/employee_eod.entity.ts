import { Attendance } from 'modules/attendance/attendance/entities/attendance.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity({ schema: 'employees', name: 'employee_eod' })
export class EmployeeEod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  attendance_id: number;

  @ManyToOne(() => Attendance, (attendance) => attendance.id)
  @JoinColumn({ name: 'attendance_id' })
  attendance: Attendance;

  @Column()
  emp_id: number;

  @ManyToOne(() => Employee, (employee) => employee.id)
  @JoinColumn({ name: 'emp_id' })
  employee: Employee;

  @Column({ type: 'varchar', length: 255 })
  task: string;

  @Column({ type: 'int' })
  time: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdOn: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedOn: Date;
}
