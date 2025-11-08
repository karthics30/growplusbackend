import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { Announcement } from './entities/announcement.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';
import { Routes } from 'modules/notification/entities/notification.entity';
import { NotificationService } from 'modules/notification/notification.service';
import { EmployeeService } from 'modules/employee/employee.service';

@Injectable()
export class AnnouncementService {
  constructor(
    @InjectRepository(Announcement)
    private readonly announcementRepository: Repository<Announcement>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    private readonly notificationService: NotificationService,
    private readonly employeeService: EmployeeService,
  ) {}

  async create(
    createAnnouncementDto: CreateAnnouncementDto,
  ): Promise<Announcement> {
    const { organizationId, targetAudience, ...data } = createAnnouncementDto;

    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${organizationId} not found.`,
      );
    }

    const announcement = this.announcementRepository.create({
      ...data,
      organizationId: organization,
      targetAudience: targetAudience,
    });

    const notifications = [];

    const employeeIds = await this.employeeService.getEmployeeIds(
      targetAudience?.departmentIds,
      targetAudience?.roleIds,
    );

    employeeIds.forEach((employeeId) => {
      notifications.push({
        employeeId: employeeId, // Target the specific employee
        title: 'New Announcement',
        content: `A new announcement has been posted`,
        route: Routes.DASHBOARD,
      });
    });

    // Loop through department IDs and role IDs, creating a combined notification
    // targetAudience.departmentIds.forEach((departmentId) => {
    //   targetAudience.roleIds.forEach((roleId) => {
    //     notifications.push({
    //       departmentId: departmentId,
    //       roleId: roleId,
    //       title: 'New Announcement',
    //       content: `A new announcement has been posted`,
    //       route: Routes.DASHBOARD,
    //     });
    //   });
    // });

    // Send all notifications
    for (const notification of notifications) {
      await this.notificationService.createNotification(notification);
    }

    return this.announcementRepository.save(announcement);
  }

  // Get all active announcements
  async getAllAnnouncements(): Promise<Announcement[]> {
    return this.announcementRepository.find({ where: { isActive: true } });
  }

  // Get a single announcement by ID
  async getAnnouncementById(id: number): Promise<Announcement> {
    const announcement = await this.announcementRepository.findOne({
      where: { id, isActive: true },
    });
    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found.`);
    }
    return announcement;
  }

  // async getAnnouncementsByDepartment(
  //   departmentIds: number[],
  // ): Promise<Announcement[]> {
  //   return this.announcementRepository
  //     .createQueryBuilder('announcement')
  //     .where(
  //       "announcement.targetAudience ->> 'departmentIds' LIKE :departmentIds",
  //       {
  //         departmentIds: `%${departmentIds.join(',')}%`, // Matching departmentIds in the JSON column
  //       },
  //     )
  //     .getMany();
  // }

  // async getAnnouncementsByRole(roleIds: number[]): Promise<Announcement[]> {
  //   return this.announcementRepository
  //     .createQueryBuilder('announcement')
  //     .where("announcement.targetAudience ->> 'roleIds' LIKE :roleIds", {
  //       roleIds: `%${roleIds.join(',')}%`, // Matching roleIds in the JSON column
  //     })
  //     .getMany();
  // }

  async getAnnouncementsByTargetAudience(
    departmentIds?: number[],
    roleIds?: number[],
  ): Promise<Announcement[]> {
    const queryBuilder =
      this.announcementRepository.createQueryBuilder('announcement');

    // Add a condition to check if isActive is true
    queryBuilder.andWhere('announcement.isActive = :isActive', {
      isActive: true,
    });

    // Check if departmentIds are provided and apply filter
    if (departmentIds && departmentIds.length > 0) {
      queryBuilder.andWhere(
        "announcement.targetAudience ->> 'departmentIds' LIKE :departmentIds",
        {
          departmentIds: `%${departmentIds.join(',')}%`,
        },
      );
    }

    // Check if roleIds are provided and apply filter
    if (roleIds && roleIds.length > 0) {
      queryBuilder.andWhere(
        "announcement.targetAudience ->> 'roleIds' LIKE :roleIds",
        {
          roleIds: `%${roleIds.join(',')}%`,
        },
      );
    }

    return queryBuilder.getMany(); // Get all matching announcements
  }

  async updateAnnouncement(updateAnnouncementDto: UpdateAnnouncementDto) {
    const { id, ...updateDepartmentDto } = updateAnnouncementDto;

    const departmentData = await this.announcementRepository.findOne({
      where: { id },
    });

    if (!departmentData) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    Object.assign(departmentData, updateDepartmentDto);

    return this.announcementRepository.save(departmentData);
  }

  async deleteAnnouncement(
    id: number,
  ): Promise<{ id: number; message: string }> {
    const announcement = await this.announcementRepository.findOne({
      where: { id },
    });

    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found.`);
    }

    // Perform soft delete by setting 'isActive' to false
    announcement.isActive = false;
    await this.announcementRepository.save(announcement);

    // Return a success message with the deleted ID
    return { id, message: `Announcement with ID ${id} has been soft deleted.` };
  }
}
