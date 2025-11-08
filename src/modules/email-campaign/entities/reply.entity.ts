import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { SendLogEntity } from './send-log.entity';

@Entity({ schema: 'employees', name: 'email_reply' })
export class ReplyEntity {
  @PrimaryGeneratedColumn()
  id?: number;

  @ManyToOne(() => SendLogEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'send_log_id' })
  sendLog?: SendLogEntity;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'message_id' })
  messageId?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'in_reply_to' })
  inReplyTo?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  from?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  subject?: string;

  @Column({ type: 'text', nullable: true })
  bodyText?: string;

  @Column({ type: 'text', nullable: true })
  bodyHtml?: string;

  @CreateDateColumn({ name: 'received_at' })
  receivedAt?: Date;
  @Column({ type: 'int', nullable: true })
  campaignId?: number;
  @Column({type: 'varchar', nullable: true})
  trackingToken?: string;

}
