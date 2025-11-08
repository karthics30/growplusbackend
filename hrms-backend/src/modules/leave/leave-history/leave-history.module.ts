import { Module } from '@nestjs/common';
import { LeaveHistoryService } from './leave-history.service';
import { LeaveHistoryController } from './leave-history.controller';

@Module({
  controllers: [LeaveHistoryController],
  providers: [LeaveHistoryService],
})
export class LeaveHistoryModule {}
