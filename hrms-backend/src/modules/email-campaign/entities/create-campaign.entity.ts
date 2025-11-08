import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { TemplateEntity } from './template.entity';
import { SendLogEntity } from './send-log.entity';

@Entity({ schema: 'employees', name: 'Create_campaign' })
export class CreateCampaignEntity {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column({ type: 'text', nullable: true })
  CampaignName: string;

  @Column({ type: 'varchar', nullable: true })
  Desc: string;

  @Column({ type: 'boolean', default: true })
 isActive: boolean;

  @CreateDateColumn({ name: 'Created_at' })
  sentAt: Date;

  // ✅ One campaign → many templates
  @OneToMany(() => TemplateEntity, (template) => template.campaign, {
    cascade: true,
  })
  templates: TemplateEntity[];

  // ✅ One campaign → many send logs
  @OneToMany(() => SendLogEntity, (log) => log.campaign, {
    cascade: true,
  })
  sendLogs: SendLogEntity[];
}
