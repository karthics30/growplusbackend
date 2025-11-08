import { PartialType } from '@nestjs/swagger';
import { CreateLeaveHistoryDto } from './create-leave-history.dto';

export class UpdateLeaveHistoryDto extends PartialType(CreateLeaveHistoryDto) {}
