import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CreateCampaignEntity } from './create-campaign.entity';

@Entity({ schema: 'employees', name: 'template' })
export class TemplateEntity {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column()
  name: string;

  @Column()
  subject: string;

  @Column({ type: 'text' })
  html: string;

  // ✅ Foreign key field
  @Column({nullable: true})
  campaignId: number;

  // ✅ Relation to Campaign
  @ManyToOne(() => CreateCampaignEntity, (campaign) => campaign.templates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'campaignId' })
  campaign: CreateCampaignEntity;

  @Column({ type: 'json', nullable: true })
  attachments?: {
    originalName: string;
    filename: string;
    path: string;
    mimeType: string;
    size: number;
  }[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
