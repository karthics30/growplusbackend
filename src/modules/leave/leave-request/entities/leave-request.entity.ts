import { Employee } from 'modules/employee/entities/employee.entity';
import { Master } from 'modules/leave/master/entities/master.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

@Entity({ schema: 'employees', name: 'leave_request' })
export class LeaveRequest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  startDate: Date;

  @Column({ nullable: true })
  endDate: Date;

  @Column({ nullable: true })
  date: Date;

  @Column({ nullable: true })
  compensateDate: Date;

  @Column({ default: 'pending' }) // Default status if not provided
  status: string;

  @Column({ nullable: true })
  reason: string;

  @Column({ nullable: true })
  managerComments: string;

  @Column({ default: true })
  isActive: boolean;

  @Column()
  type: string;

  // Foreign key relationship with Master entity (Leave Type)
  @ManyToOne(() => Master, (master) => master.leaveRequest)
  master: Master;

  @Column()
  masterId: number;

  @Column()
  leaveType: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdOn: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedOn: Date;

  // Foreign key relationship with Employee entity
  @ManyToOne(() => Employee, (employee) => employee.leaveRequests)
  employee: Employee;

  @Column() // This is optional, as employeeId will be handled by ManyToOne relation
  employeeId: number;

  @Column({ type: 'float' })
  appliedLeaveCount: number;

  @Column({ type: 'float' })
  balanceCount: number;

  @Column({ nullable: true })
  fnan: string;

  @ManyToOne(() => Organization, (organization) => organization.leaveType)
  @JoinColumn({ name: 'orgId' })
  orgId: Organization;
}
