import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
import { NotificationGateway } from './notification.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, Department, Role, Employee]),
  ], // Register the Notification entity
  controllers: [NotificationController],
  providers: [NotificationGateway, NotificationService],
  exports: [NotificationService], // Export if needed in other modules
})
export class NotificationModule {}
