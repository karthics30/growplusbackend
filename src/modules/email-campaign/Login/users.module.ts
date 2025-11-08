import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])], // Registers the User entity with TypeORM
  controllers: [UsersController],              // Adds UsersController
  providers: [UsersService],                  // Adds UsersService
  exports: [UsersService,TypeOrmModule],          
       // Optional: export service for use in other modules
})
export class UsersModule {}
