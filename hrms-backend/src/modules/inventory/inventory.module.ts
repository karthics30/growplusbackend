import { Module } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inventory } from './entities/inventory.entity';
import { AssetModule } from 'modules/asset/asset.module';

@Module({
  imports: [TypeOrmModule.forFeature([Inventory]), AssetModule], // Register the Inventory entity

  controllers: [InventoryController],
  providers: [InventoryService],
})
export class InventoryModule {}
