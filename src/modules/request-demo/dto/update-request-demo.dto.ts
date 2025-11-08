import { PartialType } from '@nestjs/swagger';
import { CreateRequestDemoDto } from './create-request-demo.dto';

export class UpdateRequestDemoDto extends PartialType(CreateRequestDemoDto) {}
