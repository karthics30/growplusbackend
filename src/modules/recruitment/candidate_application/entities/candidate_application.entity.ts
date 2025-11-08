import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Requirement } from '../../requirement/entities/requirement.entity'; // Make sure to import Requirement
import { Organization } from 'modules/organization/entities/organization.entity';

@Entity({ schema: 'organizations', name: 'candidate_applications' })
export class CandidateApplication {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  firstName: string;

  @Column({ nullable: false })
  lastName: string;

  @Column({ nullable: false })
  personalEmail: string;

  @Column({ nullable: false })
  mobileNumber: string;

  @Column({ nullable: false })
  gender: string;

  @Column({ nullable: false })
  dateOfBirth: string;

  @Column({ nullable: false })
  address: string;

  @Column({ nullable: false })
  city: string;

  @Column({ nullable: false })
  state: string;

  @Column({ nullable: false })
  postalCode: string;

  @Column({ nullable: false })
  country: string;

  @Column({ nullable: false })
  workExperience: string;

  @Column({ nullable: false })
  applyingFor: string;

  @Column({ nullable: false })
  resume: string;

  @Column({ default: true })
  isActive: boolean; // Indicates if the application is active

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdOn: Date; // Automatically set the creation timestamp

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedOn: Date; // Automatically set the update timestamp

  @Column({ nullable: false, default: 'open' })
  status: string; // Status of the application (e.g., "submitted", "under review", "accepted", "rejected")

  @Column({ nullable: true }) // Store only the date without time
  interviewDate?: string; // Date of the scheduled interview (formatted as 'YYYY-MM-DD')

  @Column({ type: 'varchar', nullable: true })
  comments: string;

  @ManyToOne(
    () => Requirement,
    (requirement) => requirement.candidateApplications,
  )
  @JoinColumn({ name: 'requirementId' })
  requirement: Requirement;

  @Column()
  requirementId: number; // Foreign key referencing Requirement

  @Column({ type: 'varchar', nullable: true })
  joiningDate: string;

  @Column({ type: 'varchar', nullable: true })
  expireDate: string;

  @Column({ type: 'varchar', nullable: true })
  ctc: string;

  @Column({ type: 'varchar', nullable: true })
  reason: string;

  // Add organizationId as a foreign key to the organization table
  @ManyToOne(
    () => Organization,
    (organization) => organization.candidateApplication,
  )
  organizationId: Organization;
}
