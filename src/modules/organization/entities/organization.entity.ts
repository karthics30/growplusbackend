// import { Employee } from 'src/module/employee/employee.entity';
import { Announcement } from 'modules/announcement/entities/announcement.entity';
import { AppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/appraisal-cycle.entity';
import {
  AppraisalGoal,
  Goal,
} from 'modules/appraisal/masters/appraisal-goals/entities/appraisal-goal.entity';
import { Rating } from 'modules/appraisal/masters/rating/entities/rating.entity';
import { AssetType } from 'modules/asset/entities/asset-type.entity';
import { Asset } from 'modules/asset/entities/asset.entity';
import { Attendance } from 'modules/attendance/attendance/entities/attendance.entity';
import { Complaint } from 'modules/complaints/entities/complaint.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Inventory } from 'modules/inventory/entities/inventory.entity';
import { LeaveRequest } from 'modules/leave/leave-request/entities/leave-request.entity';
import { Master } from 'modules/leave/master/entities/master.entity';
import { License } from 'modules/license/entities/license.entity';
import { Project } from 'modules/project/projects/entities/project.entity';
import { CandidateApplication } from 'modules/recruitment/candidate_application/entities/candidate_application.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import { Requirement } from 'modules/recruitment/requirement/entities/requirement.entity';
import { TimeSheetMaster } from 'modules/timesheet/timesheetmaster/entities/timesheetmaster.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ schema: 'organizations', name: 'organization_details1' }) // Correct spelling of "organization"
export class Organization {
  // Use "Organization" as class name
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 100 })
  district: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;

  @Column({ type: 'varchar', length: 100 })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  landLineNumber: string;

  @Column({ type: 'varchar', length: 255 })
  address: string;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'text', nullable: true })
  logo: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => Employee, (employee) => employee.organizationId)
  employee: Employee[];

  @OneToMany(() => TimeSheetMaster, (timesheet) => timesheet.organizationId)
  timeSheetMaster: TimeSheetMaster[];

  @OneToMany(() => Project, (project) => project.organizationId)
  projects: Project[];

  @OneToMany(() => Attendance, (project) => project.organizationId)
  attendance: Attendance[];

  @OneToMany(() => Department, (department) => department.organizationId)
  department: Department[];

  @OneToMany(() => Designation, (designation) => designation.organizationId)
  designation: Designation[];

  @OneToMany(() => Master, (leaveType) => leaveType.organizationId)
  leaveType: Master[];

  @OneToMany(() => AssetType, (assetType) => assetType.organizationId)
  assetType: AssetType[];

  @OneToMany(() => Asset, (asset) => asset.organizationId)
  asset: Asset[];

  @OneToMany(() => Inventory, (inventory) => inventory.organizationId)
  inventory: Inventory[];

  @OneToMany(
    () => AppraisalCycle,
    (appraisalCycle) => appraisalCycle.organizationId,
  )
  appraisalCycle: AppraisalCycle[];

  @OneToMany(() => Goal, (goal) => goal.organization)
  goal: Goal[];

  @OneToMany(() => Rating, (rating) => rating.organization)
  rating: Rating[];

  @OneToMany(() => Complaint, (complaint) => complaint.organizationId)
  complaint: Complaint[];

  @OneToMany(() => Announcement, (announcement) => announcement.organizationId)
  announcement: Announcement[];

  @OneToMany(() => LeaveRequest, (leaveRequest) => leaveRequest.orgId)
  leave: LeaveRequest[];

  @OneToMany(
    () => CandidateApplication,
    (candidateApplication) => candidateApplication.organizationId,
  )
  candidateApplication: CandidateApplication[];

  @OneToMany(
    () => Requirement,
    (requirementRaising) => requirementRaising.organizationId,
  )
  requirementRaising: Project[];

  // @ManyToOne(() => License, (license) => license.organizationLicense)
  // @JoinColumn({ name: 'licenseId' })
  // license: License;

  // @Column({ type: 'timestamp', nullable: true })
  // licenseStartDate: Date;

  // @Column({ type: 'timestamp', nullable: true })
  // licenseExpiryDate: Date;

  // @Column({ type: 'boolean', nullable: true, default: false })
  // licenseExpired: boolean;

  // @Column({ type: 'int', nullable: true })
  // numberOfEmployees: number;
}
