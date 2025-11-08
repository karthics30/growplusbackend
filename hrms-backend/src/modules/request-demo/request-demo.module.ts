import { Module } from '@nestjs/common';
import { RequestDemoService } from './request-demo.service';
import { RequestDemoController } from './request-demo.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  NewsletterSubscription,
  RequestDemo,
} from './entities/request-demo.entity';
import { EmailModule } from 'email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RequestDemo, NewsletterSubscription]),
    EmailModule,
  ],

  controllers: [RequestDemoController],
  providers: [RequestDemoService],
})
export class RequestDemoModule {}
