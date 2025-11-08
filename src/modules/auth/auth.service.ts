import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../users/user/user.service';
import { JwtService } from '@nestjs/jwt';

import { MESSAGES } from '../../constants/messages.constants';
import { User } from '../users/user/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { ConfigService } from '@nestjs/config';
import { CryptoService } from 'common/modules/services/crypt.service';
import { Role } from 'modules/RBAC/role/entities/role.entity';
import { Employee } from 'modules/employee/entities/employee.entity';
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private usersService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private readonly cryptoService: CryptoService,
  ) {}

  //before adding department id

  async signIn(
    email: string,
    pass: string,
  ): Promise<{
    accessToken: string;
    refreshToken?: string;
    userInfo: {
      roleName: string;
      userId: number;
      userName: string;
      roleId: number;
      userEmail: string;
      orgId: number;
      departmentId: number;
    };
    userImg: {
      img: string | null;
    };
  }> {
    try {
      const emailName = email.toLocaleLowerCase();
      const user = await this.usersService.findOne(emailName, true);

      const isPasswordValid = this.cryptoService.verifyPassword(
        pass,
        user.password,
        user.salt,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException(MESSAGES.UNAUTHORIZED_ACCESS);
      }
      const userRoleData = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .where('user.email = :email', { email: emailName })
        .select([
          'user.id',
          'user.username',
          'user.email',
          'role.name',
          'role.id',
        ])
        .getOne();

      const employee = await this.employeeRepository
        .createQueryBuilder('employee') // Ensure this refers to the Employee table correctly
        .leftJoinAndSelect('employee.departmentid', 'department') // Join the department relation
        .leftJoin('employee.organization', 'organization') // ✅ Join the organization table
        // .leftJoinAndSelect('organization.license', 'license') // ✅ Join and select license

        .where('"personalEmail" = :email ', { email: emailName }) // Adjust to use either email field
        .select([
          'employee.id',
          'employee.employeeId',
          'employee.photo',
          'employee.organizationId',
          'organization', // ✅ Select license fields explicitly
          'department.id', // Include department fields explicitly
        ]) // Select the employee ID
        .getOne();

      // const employeeLicense = await this.employeeRepository.findOne({
      //   where: { personalEmail: emailName },
      //   relations: ['departmentid', 'organization', 'organization.license'], // Specify related entities here
      // });

      const userInfo = {
        userId: user.id,
        userName: user.username,
        userEmail: user.email,
        roleName: user.role.name,
        roleId: user.role.id,
        employeeId: employee ? employee.id : null, // Get employee ID if found
        empId: employee ? employee.employeeId : null, // Get employee ID if found
        orgId: employee ? employee.organizationId : null,
        departmentId: employee ? employee?.departmentid?.id : null,
        // licenseId: employeeLicense?.organization?.license?.id || null, // <-- Add this line
        // licenseStatus: employeeLicense?.organization?.licenseExpired, // <-- Add this line
      };
      const userImg = {
        img: employee ? employee.photo : null,
      };

      const accessToken = await this.jwtService.signAsync(userInfo);
      const isRefreshTokenEnable =
        this.configService.get<string>('ISREFRESH_TOKEN');
      const refreshToken =
        isRefreshTokenEnable === 'true'
          ? await this.jwtService.signAsync(userInfo, {
              expiresIn: this.configService.get<string>(
                'REFRESH_TOKEN_EXPIRES_IN',
              ),
            })
          : null;
      // const userInfo = {
      //   roleName: payload.role,
      //   userId: payload.userId,
      //   userName: payload.username,
      // };

      return refreshToken
        ? { accessToken, refreshToken, userInfo, userImg }
        : { accessToken, userInfo, userImg };
    } catch (err) {
      throw err;
    }
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const newPayload = {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
        userEmail: payload.email,
      };

      const accessToken = await this.jwtService.signAsync(newPayload);
      return { accessToken };
    } catch (error) {
      throw new UnauthorizedException(MESSAGES.INVALID_TOKEN);
    }
  }

  async createUser(createUserDto: CreateUserDto) {
    try {
      // Log input data for debugging

      // Hash the password
      const { hash: hashedPassword, salt } = this.cryptoService.hashPassword(
        createUserDto.password,
      );
      const roleId = createUserDto.roleId;
      const role = await this.roleRepository.findOne({
        where: { id: roleId },
      });

      // Log the hashed password and salt

      // Create and save the user in the User table
      const user = this.userRepository.create({
        ...createUserDto,
        password: hashedPassword,
        salt: salt,
        role: role,
      });

      const createdUser = await this.userRepository.save(user);

      // Log success message

      return {
        message: 'User created successfully',
        user: {
          username: createdUser.username,
          email: createdUser.email,
        },
      };
    } catch (err) {
      // Log the error details
      console.error('Error creating user:', err);

      // Throw a more specific error message
      throw new InternalServerErrorException(`Failed to create user: ${err}`);
    }
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.userRepository.findOne({ where: { email, isActive: true } });
  }

  async updateUser(user: User): Promise<User> {
    return this.userRepository.save(user);
  }
}
