import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CreateCampaignEntity } from './create-campaign.entity';

@Entity({ schema: 'employees', name: 'email_campaign_log' })
export class SendLogEntity {
  @PrimaryGeneratedColumn()
  id?: number;

  // ✅ Foreign key column
  @Column({ nullable: true })
  campaignId: number;

  // ✅ Relationship to campaign table
  @ManyToOne(() => CreateCampaignEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaignId' })
  campaign: CreateCampaignEntity;

  // --- Main fields ---
  @Column({ type: 'text' })
  recipient: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  status: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  templateName?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  subject?: string;

  @Column({ type: 'text', nullable: true })
  error?: string;

  @CreateDateColumn({ name: 'sent_at' })
  sentAt: Date;

  // --- Tracking / metadata fields ---
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'message_id' })
  messageId?: string;

  @Column({
    type: 'varchar',
    length: 128,
    nullable: true,
    unique: true,
    name: 'tracking_token',
  })
  trackingToken?: string;

  @Column({ type: 'int', nullable: false, default: 0, name: 'open_count' })
  openCount?: number;

  @Column({ type: 'timestamp', nullable: true, name: 'first_opened_at' })
  firstOpenedAt?: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'last_opened_at' })
  lastOpenedAt?: Date;

  @Column({ type: 'int', nullable: false, default: 0, name: 'click_count' })
  clickCount?: number;

  @Column({ type: 'timestamp', nullable: true, name: 'replied_at' })
  repliedAt?: Date;
}
