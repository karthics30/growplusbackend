import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from './notification.service';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Employee } from 'modules/employee/entities/employee.entity';
import { Notification } from './entities/notification.entity';
import { Injectable, NotFoundException } from '@nestjs/common';

// @WebSocketGateway({
//   cors: {
//     origin: '*',
//     methods: ['GET', 'POST'],
//     credentials: true,
//   },
// })
@WebSocketGateway({ cors: { origin: '*' }, path: '/api/socket.io' })
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<
    string,
    { userId: number; roleId: number; departmentId: number }
  >();

  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

  handleConnection(client: Socket) {
    const userId = parseInt(client.handshake.query.userId as string, 10);
    if (!userId || isNaN(userId)) {
      client.disconnect();
      return;
    }
    this.joinUserRoom(client, userId);
  }

  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id); // Remove client from connectedClients map
  }

  // async joinUserRoom(client: Socket, userId: number) {
  //   client.join(`user_${userId}`);

  //   const employee = await this.employeeRepository.findOne({
  //     where: { id: userId },
  //     relations: ['role', 'departmentid'],
  //   });

  //   if (!employee) {
  //     throw new NotFoundException(`Employee with ID ${userId} not found.`);
  //   }

  //   const roleId = employee?.role?.id;
  //   const departmentId = employee?.departmentid?.id;
  //   this.connectedClients.set(client.id, { userId, roleId, departmentId }); // Store client info in the map

  //   const notifications = await this.notificationRepository.find({
  //     where: [
  //       { employee: { id: userId } },
  //       // { role: { id: roleId }, department: { id: departmentId } },
  //       // { role: { id: IsNull() }, department: { id: departmentId } },
  //       // { role: { id: roleId }, department: { id: IsNull() } },
  //     ],
  //     // relations: ['employee', 'role', 'department'],
  //     select: {
  //       employee: { id: true },
  //       // role: { id: true },
  //       // department: { id: true },
  //     },
  //   });

  //   this.sendNotificationToUser(userId, notifications);
  // }

  async joinUserRoom(client: Socket, userId: number) {
    try {
      const employee = await this.employeeRepository.findOne({
        where: { id: userId },
        relations: ['role', 'departmentid'],
      });
  
      if (!employee) {
        client.emit('error', { message: `Employee with ID ${userId} not found.` });
        client.disconnect();
        return;
      }
  
      client.join(`user_${userId}`);
  
      const roleId = employee?.role?.id;
      const departmentId = employee?.departmentid?.id;
      this.connectedClients.set(client.id, { userId, roleId, departmentId });
  
      const notifications = await this.notificationRepository.find({
        where: [
          { employee: { id: userId } },
          // Add more filters if needed
        ],
        select: {
          employee: { id: true },
        },
      });
  
      this.sendNotificationToUser(userId, notifications);
    } catch (error) {
      console.error(`joinUserRoom error for userId ${userId}:`, error);
      client.emit('error', { message: 'Internal server error while joining room.' });
      client.disconnect();
    }
  }
  

  sendNotificationToUser(userId: number, notifications: any) {
    this.server.to(`user_${userId}`).emit('increement', notifications); // Emit to the correct user room
  }

  sendLive(notification: any) {
    // Loop through the connected clients and emit the notification based on matching userId, roleId, and departmentId
    this.connectedClients.forEach((clientDetails, clientId) => {
      // Check if the notification matches the userId, roleId, and departmentId of the connected client
      const isMatchingUser =
        clientDetails.userId === notification?.employee?.id;
      // const isMatchingRole =
      //   clientDetails.roleId === notification?.role?.id ||
      //   notification?.role?.id === null;
      // const isMatchingDepartment =
      //   clientDetails.departmentId === notification?.department?.id ||
      //   notification?.department?.id === null;

      // If all conditions are matched, send the notification
      // if (isMatchingUser || isMatchingRole || isMatchingDepartment) {
      if (isMatchingUser) {
        this.server.to(clientId).emit('live', notification); // Emit to the correct client
      }
    });
  }
}
