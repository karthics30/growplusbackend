import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  ParseIntPipe,
  Delete,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { RoleService } from './role.service';
import { Role } from './entities/role.entity';
import { RolePermission } from './entities/role-permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleWithPermissionsDto } from './dto/update-role-with-permissions.dto';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UpdateRoleStatusDto } from './dto/update-role.dto';
import { Public } from 'common/decorators/public.decorator';

@Controller('roles')
@ApiTags('Screen Action')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  async getAllRoles(): Promise<Role[]> {
    return this.roleService.getAllRoles();
  }

  @Post()
  async createRoleWithPermissions(
    @Body() createRoleDto: CreateRoleDto,
  ): Promise<Role> {
    return this.roleService.createRoleWithPermissions(createRoleDto);
  }

  @Post(':id')
  async updateRoleWithPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRoleDto: UpdateRoleWithPermissionsDto,
  ): Promise<Role> {
    return this.roleService.updateRoleWithPermissions(id, updateRoleDto);
  }

  @Get(':id')
  getRoleById(@Param('id') roleId: number): Promise<Role> {
    return this.roleService.getRoleById(roleId);
  }

  @Post(':id/delete')
  deleteRoleById(@Param('id') roleId: number): Promise<{ message: string }> {
    return this.roleService.deleteRoleById(roleId);
  }

  @Post('delete/activeStatus')
  @ApiOperation({ summary: 'Enable or disable a role' })
  @ApiBody({ type: UpdateRoleStatusDto })
  @ApiResponse({ status: 200, description: 'Role status updated successfully' })
  async updateRoleStatus(
    @Body() updateRoleStatusDto: UpdateRoleStatusDto,
  ): Promise<{ message: string }> {
    return this.roleService.setRoleActiveStatus(updateRoleStatusDto);

    return { message: 'yes' };
  }
}
