import { Module } from '@nestjs/common';
import { LicenseService } from './license.service';
import { LicenseController } from './license.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Module as MenuModule } from '../RBAC/menu-creator/entities/module.entity';
import { LicenseModule as LicenseModuleModule } from './entities/licenseModule.entity';

import { License } from './entities/license.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([License, LicenseModuleModule, MenuModule]),
  ],

  controllers: [LicenseController],
  providers: [LicenseService],
  exports: [LicenseService], // ✅ This line is CRUCIAL
})
export class LicenseModule {}
