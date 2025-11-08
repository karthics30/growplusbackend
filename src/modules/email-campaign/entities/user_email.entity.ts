import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity({ schema: 'employees', name: 'user_email' })
export class UserEmail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  businessname: string;

  @Column({ type: 'varchar', nullable: false })
  firstname: string;

  @Column({ type: 'varchar', nullable: true })
  lastname: string;

  // username defaults to firstname
  @Column({ type: 'varchar', nullable: false, default: '' })
  username: string;

  @Column({ type: 'varchar', nullable: false })
  title: string;

  @Column({ type: 'varchar', nullable: false })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  countrycode: string;

  @Column({ type: 'varchar', nullable: true })
  workphone: string;

  @Column({ type: 'varchar', nullable: true })
  mobilecountrycode: string;

  @Column({ type: 'varchar', nullable: true })
  mobile: string;

  @Column({ type: 'varchar', nullable: false })
  vertical: string;

  @Column({ type: 'varchar', nullable: false })
  company: string;

  @Column({ type: 'varchar', nullable: true, name: 'end_client' })
  endclient: string;

  @Column({ type: 'varchar', nullable: true, name: 'reporting_manager' })
  reportingmanager: string;

  @Column({ type: 'varchar', nullable: false })
  country: string;

  @Column({ type: 'varchar', nullable: true })
  state: string;

  @Column({ type: 'varchar', nullable: true })
  city: string;

  @Column({ type: 'varchar', nullable: true })
  linkedin: string;

  @Column({ type: 'varchar', nullable: true })
  source: string;

  @Column({ type: 'varchar', nullable: true })
  address: string;

  @Column({ type: 'varchar', nullable: true })
  notes: string;

  @Column({ type: 'date', nullable: true, name: 'outreach_date' })
  outreachdate: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'varchar', nullable: true, name: 'updated_by' })
  updatedby: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

   @Column({ type: 'varchar', nullable: true })
  leadstatus: string;

  @Column({ type: 'boolean', default: true })
isactive: boolean;
}
