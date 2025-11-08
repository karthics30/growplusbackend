import { Injectable } from '@nestjs/common';
import { CreateLeaveHistoryDto } from './dto/create-leave-history.dto';
import { UpdateLeaveHistoryDto } from './dto/update-leave-history.dto';

@Injectable()
export class LeaveHistoryService {
  create(createLeaveHistoryDto: CreateLeaveHistoryDto) {
    return 'This action adds a new leaveHistory';
  }

  findAll() {
    return `This action returns all leaveHistory`;
  }

  findOne(id: number) {
    return `This action returns a #${id} leaveHistory`;
  }

  update(id: number, updateLeaveHistoryDto: UpdateLeaveHistoryDto) {
    return `This action updates a #${id} leaveHistory`;
  }

  remove(id: number) {
    return `This action removes a #${id} leaveHistory`;
  }
}
