import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ManagerCalendarService } from './manager-calendar.service';
import { CreateManagerCalendarDto } from './dto/create-manager-calendar.dto';
import { UpdateManagerCalendarDto } from './dto/update-manager-calendar.dto';

@Controller('manager-calendar')
export class ManagerCalendarController {
  constructor(private readonly managerCalendarService: ManagerCalendarService) {}

  @Post()
  create(@Body() createManagerCalendarDto: CreateManagerCalendarDto) {
    return this.managerCalendarService.create(createManagerCalendarDto);
  }

  @Get()
  findAll() {
    return this.managerCalendarService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.managerCalendarService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateManagerCalendarDto: UpdateManagerCalendarDto) {
    return this.managerCalendarService.update(+id, updateManagerCalendarDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.managerCalendarService.remove(+id);
  }
}
