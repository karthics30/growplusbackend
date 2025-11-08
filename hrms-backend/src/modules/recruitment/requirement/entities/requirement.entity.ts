import { Organization } from 'modules/organization/entities/organization.entity';
import { CandidateApplication } from 'modules/recruitment/candidate_application/entities/candidate_application.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ schema: 'organizations', name: 'requirement_raising' })
export class Requirement {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToMany(
    () => CandidateApplication,
    (candidateApplication) => candidateApplication.requirement,
  )
  candidateApplications: CandidateApplication[]; 

  @Column({ type: 'varchar' })
  department: string;

  @Column({ type: 'varchar' })
  designation: string;

  @Column({ type: 'varchar' })
  numberOfPosts: string;

  @Column({ type: 'date' })
  lastDateOfRegistration: Date;

  @Column({ type: 'varchar', nullable: true })
  gender: string;

  @Column({ type: 'varchar', nullable: true })
  agePreference: string;

  @Column({ type: 'varchar', nullable: true })
  workExperience: string;

  @Column({ type: 'varchar', nullable: true })
  createdBy: string;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  createdOn: Date;

  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  updatedOn: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'varchar', default: 'open' })
  status: string;

    // Add organizationId as a foreign key to the organization table
    @ManyToOne(() => Organization, (organization) => organization.requirementRaising)
    organizationId: Organization; 
}
