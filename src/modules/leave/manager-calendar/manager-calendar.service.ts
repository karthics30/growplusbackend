import { Injectable } from '@nestjs/common';
import { CreateManagerCalendarDto } from './dto/create-manager-calendar.dto';
import { UpdateManagerCalendarDto } from './dto/update-manager-calendar.dto';

@Injectable()
export class ManagerCalendarService {
  create(createManagerCalendarDto: CreateManagerCalendarDto) {
    return 'This action adds a new managerCalendar';
  }

  findAll() {
    return `This action returns all managerCalendar`;
  }

  findOne(id: number) {
    return `This action returns a #${id} managerCalendar`;
  }

  update(id: number, updateManagerCalendarDto: UpdateManagerCalendarDto) {
    return `This action updates a #${id} managerCalendar`;
  }

  remove(id: number) {
    return `This action removes a #${id} managerCalendar`;
  }
}
