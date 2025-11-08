import { IsEnum } from 'class-validator';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum Routes {
  ADMIN = '/role_permissions',
  EMPLOYEE = '/employee_list',
  MY_PROFILE = '/my_profile',
  ORGANIZATION = '/organization_list',
  ASSET = '/asset_list',
  MY_ASSET = '/my_assets',
  INVENTORY = '/inventory_list',
  COMPLAINTS = '/complaints',
  DASHBOARD = '/dashboard',
  LANDING_PAGE = '/landing_page',
  REQUIREMENT_RAISING = '/raise_requirement',
  RECRUITMENT = '/job_application',
  SETTINGS = '/settings',
  LEAVE_TRACKER = '/leave_tracker',
  APPLY_LEAVE = '/apply_leave',
  MANAGER = '/team_leaves',
  ASSET_TYPE = '/asset_type',
  ATTENDANCE = '/attendance',
  TASK_TRACKER = '/list_task',
  TEAM_ATTENDANCE = '/team_attendance',
  PROJECTS = '/projects',
  TEAM = '/team',
  MY_PROJECT = '/my_project',
  TIME_SHEET = '/time_sheet',
  TEAM_TIME_SHEET = '/team_time_sheet',
  APPRAISAL = '/appraisal',
  GOALS = '/goals',
  KRA = '/kra',
  GOAL = '/goal',
  MY_REVIEW = '/review',
  MY_APPRAISAL = '/my_appraisal',
  TEAM_APPRAISAL = '/team_appraisal',
}

@Entity({ schema: 'master', name: 'notification' })
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Employee, (employee) => employee.notification)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => Role, (role) => role.notification)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => Department, (role) => role.notification)
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @Column({ type: 'varchar', length: '255' })
  title: string;

  @Column({ type: 'varchar', length: '255' })
  content: string;

  @CreateDateColumn()
  created_on: Date;

  @UpdateDateColumn()
  updated_on: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @IsEnum(Routes)
  route: Routes; // Store the route based on enum

  // New Columns
  @Column({ type: 'boolean', default: true })
  isActive: boolean; // Track if the notification is active (unread)

  @Column({ type: 'timestamp', nullable: true })
  read_on: Date; // Track when the notification was read
}
