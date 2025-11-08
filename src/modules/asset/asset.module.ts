import { Module } from '@nestjs/common';
import { AssetService } from './asset.service';
import { AssetController } from './asset.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetType } from './entities/asset-type.entity';
import { Asset } from './entities/asset.entity';
import { Organization } from 'modules/organization/entities/organization.entity';
import { NotificationModule } from 'modules/notification/notification.module';
import { Employee } from 'modules/employee/entities/employee.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AssetType, Asset, Organization, Employee]),
    NotificationModule,
  ],

  controllers: [AssetController],
  providers: [AssetService],
  exports: [TypeOrmModule], // Export TypeOrmModule to use AssetTypeRepository in other modules
})
export class AssetModule {}
