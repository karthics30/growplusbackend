import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Transform } from 'class-transformer';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Organization } from 'modules/organization/entities/organization.entity';

@Entity({ schema: 'complaints', name: 'complaint' })
export class Complaint {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  compliantName: string;

  @Column('text')
  complaintsDescription: string;

  @CreateDateColumn({ type: 'date', default: () => 'CURRENT_DATE' })
  createdOn: Date;

  @Column({ type: 'varchar', length: 20, default: 'open' }) // Adjust length as needed
  status: string; // No enum, just a string

  @Column({ length: 255, nullable: true })
  closedBy: string;

  @Column({ type: 'date', nullable: true })
  updatedOn: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'varchar' }) // Change this to varchar
  createdBy: string; // Ensure this is a string

  @ManyToOne(() => Employee, (employee) => employee.complaint)
  @JoinColumn({ name: 'empId' })
  empId: Employee;

  @ManyToOne(() => Organization, (organization) => organization.complaint)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;
}
