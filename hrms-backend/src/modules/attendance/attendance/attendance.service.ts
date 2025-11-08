import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { Attendance } from './entities/attendance.entity';
import { Repository, Between } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { endOfDay, format, parseISO, startOfDay } from 'date-fns';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);

  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepository: Repository<Attendance>,
  ) {}
  // Cron runs daily at 11:59 PM
  @Cron('59 23 * * *')
  // @Cron('* * * * *') // every minute
  async autoCheckoutUnclosedAttendances() {
    this.logger.log('Running auto-checkout for unclosed attendances...');

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const openAttendances = await this.attendanceRepository.find({
      where: {
        check_in_time: Between(todayStart, todayEnd),
        check_out_time: null,
      },
    });

    const checkOutTime = new Date(); // Use current time or fix it to 23:59 if needed

    for (const attendance of openAttendances) {
      attendance.check_out_time = checkOutTime;
      await this.attendanceRepository.save(attendance);
      this.logger.log(`Auto checked-out emp_id: ${attendance.emp_id}`);
    }

    this.logger.log('Auto-checkout completed.');
  }

  // Create or Update Attendance based on check-in or check-out status
  async createOrUpdateAttendance(
    payload: CreateAttendanceDto | UpdateAttendanceDto,
  ): Promise<Attendance> {
    const { emp_id } = payload;

    // Get the start and end of the current day
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Find today's attendance records for the employee
    const existingAttendance = await this.attendanceRepository.find({
      where: {
        emp_id,
        check_in_time: Between(todayStart, todayEnd),
      },
      order: { check_in_time: 'DESC' }, // Get the latest record first
    });

    if ('check_out_time' in payload) {
      // If this is a check-out request, find the latest record without a check-out time
      const openAttendance = existingAttendance.find(
        (record) => !record.check_out_time,
      );

      if (openAttendance) {
        openAttendance.check_out_time = payload.check_out_time;
        return await this.attendanceRepository.save(openAttendance);
      } else {
        throw new Error('No open check-in record found for this employee.');
      }
    } else {
      // If this is a check-in request, create a new record if all previous records have check-out times
      const lastRecord = existingAttendance[0];
      if (lastRecord && lastRecord.check_in_time && lastRecord.check_out_time) {
        // Create a new record for a new check-in
        const newAttendance = this.attendanceRepository.create({
          emp_id,
          check_in_time: payload.check_in_time,
        });
        return await this.attendanceRepository.save(newAttendance);
      } else if (lastRecord && !lastRecord.check_out_time) {
        throw new Error(
          'Employee has already checked in without checking out.',
        );
      } else {
        // If no records exist or all records are closed, create a new check-in record
        const newAttendance = this.attendanceRepository.create({
          emp_id,
          check_in_time: payload.check_in_time,
          organizationId: {
            id: (payload as CreateAttendanceDto).organizationId,
          }, // Save only in check-in
        });
        return await this.attendanceRepository.save(newAttendance);
      }
    }
  }

  // Find all attendance records
  async findAll(): Promise<Attendance[]> {
    return this.attendanceRepository.find({ relations: ['employee'] });
  }

  async findAllByOrg(organizationId: number): Promise<Attendance[]> {
    return await this.attendanceRepository.find({
      where: { organizationId: { id: organizationId } },
      relations: ['employee'],
      order: { check_in_time: 'DESC' }, // Optional: Sort by check-in time
    });
  }

  // Find all attendance records
  async findOneById(employeeId: number): Promise<Attendance[]> {
    return this.attendanceRepository.find({
      where: { emp_id: employeeId },
      relations: ['employee'],
    });
  }

  async findByDate(employeeId: number, date: string): Promise<Attendance[]> {
    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');
    const attendanceRecords = await this.attendanceRepository.find({
      where: {
        emp_id: employeeId,
        check_in_time: Between(startOfDay, endOfDay),
      },
    });

    if (attendanceRecords.length === 0) {
      throw new NotFoundException(
        `No attendance on the selected date: ${date}`,
      );
    }

    return attendanceRecords;
  }

  async getTotalWorkingDays() {
    const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 1); // Jan 1st of the current year

    let count = 0;
    for (
      let date = new Date(startOfYear);
      date <= today;
      date.setDate(date.getDate() + 1)
    ) {
      if (date.getDay() !== 0 && date.getDay() !== 6) {
        // Exclude weekends
        count++;
      }
    }

    return count;
  }

  async getEmployeeAttendancePercentage(employeeId: number) {
    const totalWorkingDays = await this.getTotalWorkingDays();

    const result = await this.attendanceRepository
      .createQueryBuilder('attendance')
      .select('COUNT(DISTINCT DATE(attendance.check_in_time))', 'daysPresent')
      .where('attendance.emp_id = :employeeId', { employeeId })
      .getRawOne();

    const daysPresent = result?.daysPresent || 0;
    const percentage =
      totalWorkingDays > 0 ? (daysPresent / totalWorkingDays) * 100 : 0;

    return {
      employeeId,
      daysPresent,
      totalWorkingDays,
      attendancePercentage: percentage.toFixed(2),
    };
  }

  async updateAttendanceBulk(payload: Record<string, string>): Promise<void> {
    const { emp_id, organizationId, ...attendanceData } = payload;

    if (!emp_id) {
      throw new Error('Employee ID is required.');
    }

    const empIdNumber = Number(emp_id);

    if (isNaN(empIdNumber)) {
      throw new Error('Invalid Employee ID.');
    }

    for (const [date, status] of Object.entries(attendanceData)) {
      const parsedDate = parseISO(date);

      if (isNaN(parsedDate.getTime())) {
        throw new Error(`Invalid date format: ${date}`);
      }

      let checkInTime: Date | null = null;
      let checkOutTime: Date | null = null;

      if (status === 'Present' || status === 'WFH') {
        checkInTime = new Date(parsedDate.setHours(10, 0, 0, 0));
        checkOutTime = new Date(parsedDate.setHours(18, 0, 0, 0));
      } else if (status === 'Half Day') {
        checkInTime = new Date(parsedDate.setHours(10, 0, 0, 0));
        checkOutTime = new Date(parsedDate.setHours(14, 0, 0, 0));
      } else if (status === 'Absent') {
        checkInTime = new Date(parsedDate.setHours(10, 0, 0, 0));
        checkOutTime = checkInTime; // 10:00 to 10:00
      }

      // Check if record already exists
      const existingRecord = await this.attendanceRepository.findOne({
        // where: { emp_id: empIdNumber, check_in_time: checkInTime },
        where: {
          emp_id: empIdNumber,
          check_in_time: Between(startOfDay(parsedDate), endOfDay(parsedDate)),
        },
      });

      if (existingRecord) {
        // Update existing record
        existingRecord.check_in_time = checkInTime;
        existingRecord.check_out_time = checkOutTime;
        existingRecord.status = status;
        await this.attendanceRepository.save(existingRecord);
      } else {
        // Create new record if it doesn't exist
        const newEntry = this.attendanceRepository.create({
          emp_id: empIdNumber,
          check_in_time: checkInTime,
          check_out_time: checkOutTime,
          status: status,
          organizationId: { id: Number(organizationId) },
        });

        await this.attendanceRepository.save(newEntry);
      }
    }
  }

  async getAttendance(emp_id: string, start: string, end: string) {
    return this.attendanceRepository.find({
      where: {
        emp_id: Number(emp_id),
        check_in_time: Between(new Date(start), new Date(end)),
      },
    });
  }
}
