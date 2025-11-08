import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateInventoryDto } from './dto/create-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { DeleteInventoryDto } from './dto/delete-inventory.dto';

@Controller('inventory')
@ApiTags('Inventory controller')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('create')
  @ApiBody({ type: CreateInventoryDto })
  async create(@Body() createInventoryDto: CreateInventoryDto) {
    const inventory = await this.inventoryService.create(createInventoryDto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Inventory created successfully',
      data: inventory,
    };
  }

  @Post('update')
  @ApiBody({ type: UpdateInventoryDto })
  async update(@Body() updateInventoryDto: UpdateInventoryDto) {
    const updateInventory =
      await this.inventoryService.update(updateInventoryDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Inventory updated successfully',
      data: updateInventory,
    };
  }

  @Post('delete')
  @ApiBody({ type: DeleteInventoryDto })
  async remove(@Body() body: DeleteInventoryDto) {
    const { id } = body;
    const data = await this.inventoryService.deactivateInventory(+id); // Call the service method to deactivate
    return {
      message: `Inventory with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Get()
  async findAll() {
    const orgData = await this.inventoryService.findActiveInventories();
    return orgData.length ? orgData : { message: 'No data found' };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const inventory = await this.inventoryService.findOne(+id);
    return inventory
      ? inventory
      : { message: `Inventory with ID ${id} not found or is inactive` };
  }

  @Get('/by-org/:organizationId')
  async findOneByOrg(@Param('organizationId') organizationId: number) {
    const inventory = await this.inventoryService.findOneByOrg(+organizationId);
    return inventory
      ? inventory
      : {
          message: `Inventory with ID ${organizationId} not found or is inactive`,
        };
  }
}
