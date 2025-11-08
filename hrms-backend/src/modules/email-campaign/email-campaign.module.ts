import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailCampaignController } from './email-campaign.controller';
import { TrackingController } from './tracking.controller';
import { InboundController } from './inbound.controller';
import { EmailCampaignService } from './email-campaign.service';
 
import { MailService } from 'common/modules/services/mail.service';
import { TemplateEntity } from './entities/template.entity';
import { SendLogEntity } from './entities/send-log.entity';
import { UserEmail } from './entities/user_email.entity';
import { ReplyEntity } from './entities/reply.entity';
import { ReplyTrackerService } from './reply-fetch.service';
import { UserEmailController } from './user-email.controller';
import { UserEmailService } from './user-email.service';
import { CreateCampaignEntity } from './entities/create-campaign.entity';
import { User } from './Login/entities/user.entity';
 
@Module({
  imports: [TypeOrmModule.forFeature([TemplateEntity, SendLogEntity, UserEmail, ReplyEntity,CreateCampaignEntity,User])],
  controllers: [EmailCampaignController, TrackingController, InboundController,UserEmailController],
  providers: [EmailCampaignService, MailService,ReplyTrackerService,UserEmailService],
})
export class EmailCampaignModule {}
 