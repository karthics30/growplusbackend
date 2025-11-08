import { Module } from '@nestjs/common';
import { KraService } from './kra.service';
import { KraController } from './kra.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Kra } from './entities/kra.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { AppraisalCycle } from '../appraisal-cycle/entities/appraisal-cycle.entity';
import { Department } from 'modules/recruitment/requirement/entities/department.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Kra, Organization, AppraisalCycle, Department]),
  ],
  controllers: [KraController],
  providers: [KraService],
})
export class KraModule {}
