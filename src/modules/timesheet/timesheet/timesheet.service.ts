import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTimesheetDto } from './dto/create-timesheet.dto';
import { UpdateTimesheetDto } from './dto/update-timesheet.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Timesheet } from './entities/timesheet.entity';
import { Between, FindOperator, Repository } from 'typeorm';
import { format } from 'date-fns';

@Injectable()
export class TimesheetService {
  constructor(
    @InjectRepository(Timesheet)
    private readonly timesheetRepository: Repository<Timesheet>,
  ) {}

  async createTimesheets(data: CreateTimesheetDto[]): Promise<Timesheet[]> {
    if (typeof data === 'object' && !Array.isArray(data)) {
      data = Object.values(data);
    }

    const validData = data.map((item) => ({
      date: new Date(item.date), // Convert string to Date
      task: item.task && item.task !== '' ? item.task : null,
      description:
        item.description && item.description !== '' ? item.description : null,
      workTypeId:
        item.workTypeId && item.workTypeId !== null ? item.workTypeId : null,
      time: item.time && item.time !== null ? item.time : null,
      employeeId:
        item.employeeId && item.employeeId !== null ? item.employeeId : null,
      projectId:
        item.projectId && item.projectId !== null ? item.projectId : null,
    }));

    const result: Timesheet[] = [];

    for (const entry of validData) {
      // Find if an entry with the same date and projectId already exists for any employee
      const existingEntry = await this.timesheetRepository.findOne({
        where: {
          date: entry.date as Date | FindOperator<Date>,
          projectId: entry.projectId,
        },
      });

      if (existingEntry) {
        // If an existing entry exists for the same project but with a different employee
        const existingEmployeeEntry = await this.timesheetRepository.findOne({
          where: {
            date: entry.date,
            projectId: entry.projectId,
            employeeId: entry.employeeId,
          },
        });

        if (!existingEmployeeEntry) {
          // Create a new record for the same projectId and date, but a different employeeId
          const newEntry = this.timesheetRepository.create(entry);
          const savedEntry = await this.timesheetRepository.save(newEntry);
          result.push(savedEntry);
        } else {
          // Update the existing entry only if there are differences
          const isUpdated = Object.keys(entry).some(
            (key) => entry[key] !== existingEmployeeEntry[key],
          );

          if (isUpdated) {
            await this.timesheetRepository.update(
              existingEmployeeEntry.id,
              entry,
            );
            const updatedEntry = await this.timesheetRepository.findOne({
              where: { id: existingEmployeeEntry.id },
            });
            result.push(updatedEntry);
          }
        }
      } else {
        // If no matching record exists for the projectId, create a new record
        const newEntry = this.timesheetRepository.create(entry);
        const savedEntry = await this.timesheetRepository.save(newEntry);
        result.push(savedEntry);
      }
    }

    return result;
  }

  async createMonthlyTimesheets(
    data: CreateTimesheetDto[],
  ): Promise<Timesheet[]> {
    if (!Array.isArray(data) || data.length === 0) {
      throw new BadRequestException('Invalid timesheet data.');
    }

    const validData = data.map((item) => ({
      date: format(new Date(item.date), 'yyyy-MM-dd'), // Store date in YYYY-MM-DD format
      task: item.task && item.task !== '' ? item.task : null,
      description:
        item.description && item.description !== '' ? item.description : null,
      workTypeId:
        item.workTypeId && item.workTypeId !== null ? item.workTypeId : null,
      time: item.time && item.time !== null ? item.time : null,
      employeeId:
        item.employeeId && item.employeeId !== null ? item.employeeId : null,
      projectId:
        item.projectId && item.projectId !== null ? item.projectId : null,
    }));

    const result: Timesheet[] = [];

    // Get all existing timesheets for the given month
    const startDate = new Date(validData[0].date);
    startDate.setDate(1); // First day of the month
    const endDate = new Date(validData[0].date);
    endDate.setMonth(startDate.getMonth() + 1);
    endDate.setDate(0); // Last day of the month

    const existingTimesheets = await this.timesheetRepository.find({
      where: {
        date: Between(startDate, endDate),
      },
    });

    const existingMap = new Map();
    existingTimesheets.forEach((entry) => {
      const key = `${entry.date}-${entry.employeeId}-${entry.projectId}`;
      existingMap.set(key, entry);
    });

    for (const entry of validData) {
      const key = `${entry.date}-${entry.employeeId}-${entry.projectId}`;

      if (existingMap.has(key)) {
        const existingEntry = existingMap.get(key);
        const isUpdated = Object.keys(entry).some(
          (key) => entry[key] !== existingEntry[key],
        );

        if (isUpdated) {
          await this.timesheetRepository.update(existingEntry.id, entry);
          const updatedEntry = await this.timesheetRepository.findOne({
            where: { id: existingEntry.id },
          });
          result.push(updatedEntry);
        }
      } else {
        const newEntry = this.timesheetRepository.create(entry);
        const savedEntry = await this.timesheetRepository.save(newEntry);
        result.push(savedEntry);
      }
    }

    return result;
  }

  async getTimeSheetByEmployeeIDAndProjectId(
    employeeId: number,
    projectId: number,
    startDate: Date,
    endDate: Date,
  ): Promise<Timesheet[]> {
    const timesheets = await this.timesheetRepository.find({
      where: {
        employeeId: employeeId,
        projectId: projectId,
        date: Between(startDate, endDate),
      },
    });

    return timesheets;
  }

  getMonthStartAndEnd(month: string): { start: Date; end: Date } {
    if (!month || typeof month !== 'string' || !month.match(/^\d{4}-\d{2}$/)) {
      throw new Error('Invalid month format. Expected "YYYY-MM".');
    }

    const [year, monthStr] = month.split('-');
    const yearInt = parseInt(year, 10);
    const monthInt = parseInt(monthStr, 10);

    const startOfMonth = new Date(Date.UTC(yearInt, monthInt - 1, 1));

    const endOfMonth = new Date(Date.UTC(yearInt, monthInt, 1));
    endOfMonth.setDate(endOfMonth.getDate() - 1);

    startOfMonth.setUTCHours(0, 0, 0, 0);
    endOfMonth.setUTCHours(23, 59, 59, 999);

    return { start: startOfMonth, end: endOfMonth };
  }

  async getTimeSheetByEmployeeIDAndProjectIdForMonth(
    employeeId: number,
    projectId: number,
    month: string,
  ): Promise<Timesheet[]> {
    const { start, end } = this.getMonthStartAndEnd(month);

    const timesheets = await this.timesheetRepository.find({
      where: {
        employeeId: employeeId,
        projectId: projectId,
        date: Between(start, end),
      },
    });

    return timesheets;
  }

  async getAllTimeSheets(): Promise<Timesheet[]> {
    return await this.timesheetRepository.find();
  }
}
