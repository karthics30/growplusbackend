import { timeStamp } from 'console';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Timesheet } from 'modules/timesheet/timesheet/entities/timesheet.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
@Entity({ schema: 'master', name: 'timesheet' })
export class TimeSheetMaster {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAte: Date;

  @ManyToOne(() => Organization, (organization) => organization.timeSheetMaster) // Corrected the relationship property
  @JoinColumn({ name: 'orgId' })
  organizationId: Organization;

  @OneToMany(() => Timesheet, (timesheet) => timesheet.workType)
  timesheets: Timesheet[];
}
