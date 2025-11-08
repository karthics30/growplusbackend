import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../users/user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user/user.entity';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { RoleModule } from 'modules/RBAC/role/role.module';
import { UserService } from 'modules/users/user/user.service';
import { Employee } from 'modules/employee/entities/employee.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Role, Employee]),
    UserModule,
    JwtModule.registerAsync({
      global: true, 
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('SECRET_KEY'),
        signOptions: { expiresIn: configService.get<string>('EXPIRES_IN') },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, ConfigService],
  exports: [AuthService], // Export AuthService if used in other modules
})
export class AuthModule {}
