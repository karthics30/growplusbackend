import { Module } from '@nestjs/common';
import { MailService } from './services/mail.service';
import { CryptoService } from './services/crypt.service';
import { NotificationGateway } from 'modules/notification/notification.gateway';

@Module({
  providers: [MailService, CryptoService],
  exports: [MailService, CryptoService],
})
export class SharedModule {}
