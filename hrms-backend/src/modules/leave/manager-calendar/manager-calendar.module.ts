import { Module } from '@nestjs/common';
import { ManagerCalendarService } from './manager-calendar.service';
import { ManagerCalendarController } from './manager-calendar.controller';

@Module({
  controllers: [ManagerCalendarController],
  providers: [ManagerCalendarService],
})
export class ManagerCalendarModule {}
