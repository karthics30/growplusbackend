import { PartialType } from '@nestjs/swagger';
import { CreateManagerCalendarDto } from './create-manager-calendar.dto';

export class UpdateManagerCalendarDto extends PartialType(CreateManagerCalendarDto) {}
