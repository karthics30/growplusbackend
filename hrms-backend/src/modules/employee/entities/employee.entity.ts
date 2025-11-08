import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
// import { Organization } from '../organization/entities/organization.entity';
// import { Ogrnization } from '../ogrnization/entities/ogrnization.entity';
import { Organization } from '../../organization/entities/organization.entity';
import { LeaveRequest } from 'modules/leave/leave-request/entities/leave-request.entity';
import { Project } from 'modules/project/projects/entities/project.entity';
import { Team } from 'modules/project/team/entities/team.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Timesheet } from 'modules/timesheet/timesheet/entities/timesheet.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Designation } from 'modules/recruitment/requirement/entities/designation.entity';
import { EmployeeAppraisalCycle } from 'modules/appraisal/masters/appraisal-cycle/entities/employee-appraisal-cycle.entity';
import { Goal } from 'modules/appraisal/masters/appraisal-goals/entities/appraisal-goal.entity';
import { EmployeeAppraisalGoal } from 'modules/appraisal/employee-appraisal-goal/entities/employee-appraisal-goal.entity';
import { StatusDetailDto } from 'modules/appraisal/employee-appraisal-goal/dto/update-employee-appraisal-goal.dto';
import { SelfAppraisal } from 'modules/appraisal/self-appraisal/entities/self-appraisal.entity';
import { Notification } from 'modules/notification/entities/notification.entity';
import { Asset } from 'modules/asset/entities/asset.entity';
import { Complaint } from 'modules/complaints/entities/complaint.entity';

@Entity({ schema: 'employees', name: 'employee_details1' })
export class Employee {
  // Basic info
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  firstName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  lastName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mobileNumber: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  personalEmail: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  employeeId: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  officialEmail: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  location: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  designation: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  reportingTo: string;

  // Personal info
  @Column({ type: 'date', nullable: true })
  dateOfBirth: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  presentAddress: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  permanentAddress: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  fatherName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  motherName: string;

  @Column({ type: 'varchar', length: 100, default: 'Active', nullable: true })
  employeeStatus: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  gender: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  employeeType: string;

  @ManyToOne(() => Role, (role) => role.id, { nullable: true })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @Column({ type: 'integer', nullable: true })
  roleId: number;

  @Column({ type: 'varchar', length: 100, default: 'L1', nullable: true })
  employeeLevel: string;

  @Column({ type: 'date', nullable: true })
  dateOfJoining: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  workExperience: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  maritalStatus: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  bloodGroup: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  emergencyContactPerson: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  relationship: string;

  @Column({ type: 'varchar', length: 15, nullable: true })
  contactNumber: string;

  @Column({ type: 'integer' })
  organizationId: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;

  @Column({ type: 'boolean', nullable: true })
  isReportingManager: boolean;

  @ManyToOne(() => Organization, (organization) => organization.id)
  organization: Organization;

  @ManyToOne(() => Department, (department) => department.id)
  @JoinColumn({ name: 'department_id' }) // Explicitly define the column name
  departmentid: Department;

  @ManyToOne(() => Designation, (designation) => designation.id)
  @JoinColumn({ name: 'designation_id' }) // Explicitly define the column name
  designationid: Designation;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'date', default: () => 'CURRENT_DATE' })
  createdOn: Date;

  @Column({ type: 'date', nullable: true })
  updatedOn: Date;

  @Column({ type: 'text', nullable: true })
  photo: string;

  @OneToMany(() => LeaveRequest, (leaveRequest) => leaveRequest.employeeId)
  leaveRequests: LeaveRequest[];

  @OneToMany(() => Project, (project) => project.projectManagerId)
  project: Project[];

  @OneToMany(() => Team, (team) => team.employee)
  team: Team[];

  @OneToMany(() => Timesheet, (team) => team.project)
  employee: Timesheet[];

  @OneToMany(
    () => EmployeeAppraisalCycle,
    (employeeAppraisalCycle) => employeeAppraisalCycle.employee, // This should match the field in EmployeeAppraisalCycle
  )
  employeeAppraisalCycles: EmployeeAppraisalCycle[];

  @OneToMany(() => EmployeeAppraisalGoal, (team) => team.employee)
  employeeGoal: EmployeeAppraisalGoal[];

  @OneToMany(() => SelfAppraisal, (self) => self.employee)
  selfAppraisal: SelfAppraisal[];

  @OneToMany(() => Notification, (self) => self.employee)
  notification: Notification[];

  @OneToMany(() => Asset, (asset) => asset.empId)
  asset: Asset[];

  @OneToMany(() => Complaint, (complaint) => complaint.empId)
  complaint: Complaint[];
}
