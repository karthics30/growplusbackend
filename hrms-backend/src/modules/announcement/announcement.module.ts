import { Module } from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { AnnouncementController } from './announcement.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Announcement } from './entities/announcement.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { NotificationModule } from 'modules/notification/notification.module';
import { EmployeeModule } from 'modules/employee/employee.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Organization, Announcement]),
    NotificationModule,
    EmployeeModule,
  ],
  controllers: [AnnouncementController],
  providers: [AnnouncementService],
})
export class AnnouncementModule {}
