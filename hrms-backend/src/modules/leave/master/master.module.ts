import { Module } from '@nestjs/common';
import { MasterService } from './master.service';
import { MasterController } from './master.controller';
import { Master } from './entities/master.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Master, Organization])],
  controllers: [MasterController],
  providers: [MasterService],
  exports: [MasterService], // Export MasterService
})
export class MasterModule {}
