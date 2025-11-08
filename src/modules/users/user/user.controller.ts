import { Body, Controller, Get, NotFoundException, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user.entity';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { UpdatePasswordDto } from './update-password.dto'; // Import your DTO
import { GetIdByEmailDto } from './get-id-by-email.dto'; // Import your DTO
import { Public } from 'common/decorators/public.decorator';

@Controller('users')
@ApiTags('Users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll(): Promise<User[]> {
    const users = await this.userService.findAll();
    return users; // This line will return the list of users.
  }
  @Public()
  @Post('get-id-by-email')
  @ApiBody({ type: GetIdByEmailDto }) // Use the DTO here
  async getIdByEmail(
    @Body() { email }: GetIdByEmailDto, // Use DTO type for better type checking
  ): Promise<{ id: number }> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { id: user.id }; // Return user ID
  }

  @Public()
  @Post('update-password')
  @ApiBody({ type: UpdatePasswordDto }) // Use the DTO here
  async updatePassword(
    @Body() updatePasswordDto: UpdatePasswordDto, // Use DTO for better type safety
  ): Promise<{ message: string }> {
    const { userId, newPassword } = updatePasswordDto;

    const user = await this.userService.findOneById(Number(userId)); // Convert userId to number
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userService.updatePassword(Number(userId), newPassword); // Update the password
    return { message: 'Password updated successfully' }; // Success response
  }
}
