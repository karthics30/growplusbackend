import { NotificationGateway } from 'modules/notification/notification.gateway';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { Employee } from 'modules/employee/entities/employee.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, LessThan, Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  async createNotification(
    createNotificationDto: CreateNotificationDto,
  ): Promise<Notification> {
    const { employeeId, roleId, departmentId, title, content, route } =
      createNotificationDto;

    // Validate employeeId, roleId, and departmentId
    if (employeeId) {
      const employeeExists = await this.employeeRepository.findOne({
        where: { id: employeeId },
      });
      if (!employeeExists) {
        throw new BadRequestException(
          `Employee with ID ${employeeId} does not exist.`,
        );
      }
    }

    if (roleId) {
      const roleExists = await this.roleRepository.findOne({
        where: { id: roleId },
      });
      if (!roleExists) {
        throw new BadRequestException(`Role with ID ${roleId} does not exist.`);
      }
    }

    if (departmentId) {
      const departmentExists = await this.departmentRepository.findOne({
        where: { id: departmentId },
      });
      if (!departmentExists) {
        throw new BadRequestException(
          `Department with ID ${departmentId} does not exist.`,
        );
      }
    }

    // Create notification
    const notification = this.notificationRepository.create({
      employee: employeeId ? { id: employeeId } : null,
      role: roleId ? { id: roleId } : null,
      department: departmentId ? { id: departmentId } : null,
      title,
      content,
      route,
    });

    const storedata = await this.notificationRepository.save(notification);
    this.notificationGateway.sendLive(storedata);

    return storedata;
  }

  // async getNotifications(employeeId: number) {
  //   // Fetch employee data if employeeId is provided
  //   const employee = await this.employeeRepository.findOne({
  //     where: { id: employeeId },
  //     relations: ['role', 'departmentid'],
  //   });

  //   if (!employee) {
  //     throw new NotFoundException(`Employee with ID ${employeeId} not found.`);
  //   }

  //   // Get roleId and departmentId from the employee data
  //   const roleId = employee.role.id;
  //   const departmentId = employee.departmentid.id;

  //   // Fetch notifications where role_id or department_id is null in the notification table
  //   return await this.notificationRepository.find({
  //     where: [
  //       {
  //         employee: { id: employeeId },
  //       },
  //       {
  //         role: { id: roleId },
  //         department: { id: departmentId },
  //       },
  //       {
  //         // Ensure the condition where role_id is null or department_id is null
  //         // This applies the same logic as SQL: (role_id IS NULL OR department_id IS NULL)
  //         role: { id: IsNull() },
  //         department: { id: departmentId },
  //       },
  //       {
  //         role: { id: roleId },
  //         department: { id: IsNull() },
  //       },
  //     ],
  //     relations: ['employee', 'role', 'department'],
  //     select: {
  //       employee: {
  //         id: true, // Select only employeeId
  //       },
  //       role: {
  //         id: true, // Select only roleId
  //       },
  //       department: {
  //         id: true, // Select only departmentId
  //       },
  //     },
  //   });
  // }

  async getNotifications(employeeId: number) {
    // Fetch notifications where employee ID matches
    const notifications = await this.notificationRepository.find({
      where: { employee: { id: employeeId } },
      relations: ['employee'],
      select: {
        employee: {
          id: true, // Select only employeeId
        },
      },
    });

    if (!notifications.length) {
      throw new NotFoundException(
        `No notifications found for employee ID ${employeeId}`,
      );
    }
    this.notificationGateway.sendNotificationToUser(employeeId, notifications);

    return notifications;
  }

  // async getNotifications(employeeId: number) {
  //   // Fetch employee data if employeeId is provided
  //   const employee = await this.employeeRepository.findOne({
  //     where: { id: employeeId },
  //     relations: ['role', 'departmentid'],
  //   });

  //   if (!employee) {
  //     throw new NotFoundException(`Employee with ID ${employeeId} not found.`);
  //   }

  //   // Get roleId and departmentId from the employee data
  //   const roleId = employee.role.id;
  //   const departmentId = employee.departmentid.id;

  //   // Fetch notifications where role_id or department_id is null in the notification table
  //   const notifications = await this.notificationRepository.find({
  //     where: [
  //       {
  //         employee: { id: employeeId },
  //       },
  //       {
  //         role: { id: roleId },
  //         department: { id: departmentId },
  //       },
  //       {
  //         // Ensure the condition where role_id is null or department_id is null
  //         role: { id: IsNull() },
  //         department: { id: departmentId },
  //       },
  //       {
  //         role: { id: roleId },
  //         department: { id: IsNull() },
  //       },
  //     ],
  //     relations: ['employee', 'role', 'department'],
  //     select: {
  //       employee: {
  //         id: true, // Select only employeeId
  //       },
  //       role: {
  //         id: true, // Select only roleId
  //       },
  //       department: {
  //         id: true, // Select only departmentId
  //       },
  //     },
  //   });

  //   // Send the notifications to the specific user via WebSocket
  //   // this.notificationGateway.sendNotificationToUser(employeeId, notifications);

  //   return notifications;
  // }

  async markNotificationAsRead(
    notificationIds: number | number[],
  ): Promise<string> {
    // If it's a single ID, convert it to an array for consistent handling
    const ids = Array.isArray(notificationIds)
      ? notificationIds
      : [notificationIds];

    // Find notifications that match the given IDs and are active
    const notifications = await this.notificationRepository.find({
      where: {
        id: In(ids), // Using In() to match multiple IDs
        isActive: true,
      },
    });

    if (notifications.length === 0) {
      throw new Error(
        'No active notifications found or already marked as read.',
      );
    }

    // Mark each notification as read
    notifications.forEach((notification) => {
      notification.read_on = new Date();
    });

    // Save all the updated notifications at once
    await this.notificationRepository.save(notifications);

    return `${notifications.length} notification(s) marked as read.`;
  }

  @Cron('0 0 * * *')
  async archiveOldNotifications(): Promise<void> {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - 30); // 30 days ago

    await this.notificationRepository.update(
      { created_on: LessThan(thresholdDate), isActive: true },
      { isActive: false },
    );
  }
}
