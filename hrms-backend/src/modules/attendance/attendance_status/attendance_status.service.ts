import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAttendanceStatusDto } from './dto/create-attendance_status.dto';
import { UpdateAttendanceStatusDto } from './dto/update-attendance_status.dto';
import { AttendanceStatus } from './entities/attendance_status.entity';
import { IsNull, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class AttendanceStatusService {
  constructor(
    @InjectRepository(AttendanceStatus)
    private attendanceStatusRepository: Repository<AttendanceStatus>,
  ) {}
  async updateAttendanceStatus(
    createAttendanceStatusDto: CreateAttendanceStatusDto,
  ): Promise<AttendanceStatus> {
    const { attendanceId, statusType, inTime, outTime } =
      createAttendanceStatusDto;

    if (statusType === 'active') {
      const activeStatus = await this.attendanceStatusRepository.findOne({
        where: {
          attendance_id: attendanceId,
          status_type: 'active',
          out_time: IsNull(),
        },
      });

      if (!activeStatus) {
        const newActiveStatus = new AttendanceStatus();
        newActiveStatus.attendance_id = attendanceId;
        newActiveStatus.status_type = 'active';
        newActiveStatus.in_time = inTime;
        return this.attendanceStatusRepository.save(newActiveStatus);
      } else {
        activeStatus.out_time = outTime;
        await this.attendanceStatusRepository.save(activeStatus);

        const newStatus = new AttendanceStatus();
        newStatus.attendance_id = attendanceId;
        newStatus.status_type = statusType;
        newStatus.in_time = inTime;
        return this.attendanceStatusRepository.save(newStatus);
      }
    } else {
      const newStatus = new AttendanceStatus();
      newStatus.attendance_id = attendanceId;
      newStatus.status_type = statusType;
      newStatus.in_time = inTime;
      return this.attendanceStatusRepository.save(newStatus);
    }
  }
}
