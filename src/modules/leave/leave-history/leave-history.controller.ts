import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { LeaveHistoryService } from './leave-history.service';
import { CreateLeaveHistoryDto } from './dto/create-leave-history.dto';
import { UpdateLeaveHistoryDto } from './dto/update-leave-history.dto';

@Controller('leave-history')
export class LeaveHistoryController {
  constructor(private readonly leaveHistoryService: LeaveHistoryService) {}

  @Post()
  create(@Body() createLeaveHistoryDto: CreateLeaveHistoryDto) {
    return this.leaveHistoryService.create(createLeaveHistoryDto);
  }

  @Get()
  findAll() {
    return this.leaveHistoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leaveHistoryService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLeaveHistoryDto: UpdateLeaveHistoryDto) {
    return this.leaveHistoryService.update(+id, updateLeaveHistoryDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leaveHistoryService.remove(+id);
  }
}
