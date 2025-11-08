import { PartialType } from '@nestjs/swagger';
import { CreateSelfAppraisalDto } from './create-self-appraisal.dto';

export class UpdateSelfAppraisalDto extends PartialType(
  CreateSelfAppraisalDto,
) {}
