import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { EmailController } from './email.controller';
import { SharedModule } from 'common/modules/shared.module';
import { EmailTemplateService } from './email-template.service';

@Module({
  controllers: [EmailController],
  providers: [EmailService, SharedModule, EmailTemplateService],
  imports: [SharedModule],
  exports: [EmailService],
})
export class EmailModule {}
