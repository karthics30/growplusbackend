import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { Public } from 'common/decorators/public.decorator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Notificationss')
@Controller('notification')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  async createNotification(
    @Body() createNotificationDto: CreateNotificationDto,
  ) {
    return this.notificationService.createNotification(createNotificationDto);
  }

  // @Get(':employeeId/:roleId/:departmentId')
  // async getNotifications(
  //   @Param('employeeId') employeeId?: number,
  //   @Param('roleId') roleId?: number,
  //   @Param('departmentId') departmentId?: number,
  // ) {
  //   return this.notificationService.getNotifications({
  //     employeeId,
  //     roleId,
  //     departmentId,
  //   });
  // }

  @Get(':employeeId')
  async getNotifications(@Param('employeeId') employeeId: number) {
    return this.notificationService.getNotifications(employeeId);
  }

  @Post('mark-read')
  async markAsRead(@Body() body: { id: number }): Promise<string> {
    const { id } = body;
    return this.notificationService.markNotificationAsRead(id);
  }
}
