import { PartialType } from '@nestjs/mapped-types';
import { CreateRetellDto } from './create-retell.dto';

export class UpdateRetellDto extends PartialType(CreateRetellDto) {}
