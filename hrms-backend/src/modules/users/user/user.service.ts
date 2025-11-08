import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/user.entity';
import { CryptoService } from 'common/modules/services/crypt.service';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly cryptoService: CryptoService,
  ) {}

  async findAll(isAuth: boolean = false): Promise<User[]> {
    const email = await this.userRepository.find({
      where: {
        isActive: true, // ✅ filter active users only
      },
      select: isAuth
        ? ['id', 'username', 'email', 'password', 'salt']
        : ['id', 'username', 'email'],
      relations: ['role'], // Specify the relation to join with the role entity
      join: {
        alias: 'user', // Alias for User entity
        innerJoinAndSelect: {
          role: 'user.role', // Inner join with Role entity
        },
      },
    });

    return email;
  }

  // Find user by email
  async findByEmail(email: string): Promise<User | undefined> {
    return await this.userRepository.findOne({
      where: { email, isActive: true },
    });
  }

  async findOne(email: string, isAuth: true): Promise<User | undefined> {
    const users = await this.findAll(isAuth);

    return users.find((user) => user.email === email);
  }

  // Find user by ID
  async findOneById(userId: number): Promise<User | undefined> {
    return this.userRepository.findOne({ where: { id: userId } });
  }

  // Update password method
  async updatePassword(userId: number, newPassword: string): Promise<void> {
    // Hash the new password and generate salt
    const { hash: hashedPassword, salt } =
      this.cryptoService.hashPassword(newPassword);

    // Update the user's password and salt in the database
    await this.userRepository.update(userId, {
      password: hashedPassword,
      salt: salt,
    });
  }
}
