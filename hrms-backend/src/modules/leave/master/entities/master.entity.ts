import { LeaveRequest } from 'modules/leave/leave-request/entities/leave-request.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity({ schema: 'master', name: 'leave_type' })
export class Master {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  type: string;

  @Column()
  applicableForAllEmployees: boolean;

  @Column({ nullable: true })
  applicableFor: string;

  @Column({ nullable: true })
  department: string;

  @Column({ nullable: true })
  designation: string;

  @Column({ nullable: true })
  location: string;

  @Column()
  leaveCyclePeriod: string; // 'yearly' or 'monthly'

  @Column('float')
  leaveCount: number;

  @Column({ default: true })
  isActive: boolean; // Soft delete indicator

  @CreateDateColumn({ name: 'created_on' })
  createdOn: Date;

  @UpdateDateColumn({ name: 'updated_on' })
  updatedOn: Date;

  @Column({ nullable: true })
  rollOver: boolean;

  @Column({ nullable: true })
  rollOverCount: number;

  // Relation to LeaveRequest
  @OneToMany(() => LeaveRequest, (leaveRequest) => leaveRequest.master)
  leaveRequest: LeaveRequest[];

  @ManyToOne(() => Organization, (organization) => organization.leaveType)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;
}
