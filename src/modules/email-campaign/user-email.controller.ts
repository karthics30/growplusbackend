import { Controller, Post, UseInterceptors, UploadedFile, Req, Body, Get, Put, Param, ParseIntPipe, Delete } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserEmailService } from './user-email.service';
import { BulkUploadResponseDto } from './dto/bulk-user-email.dto';
import { Public } from 'common/decorators/public.decorator';
import { UserEmail } from './entities/user_email.entity';

@Controller('user-emails')
export class UserEmailController {
  constructor(private readonly userEmailService: UserEmailService) {}

  @Public()
  @Post('bulk-upload')
  @UseInterceptors(FileInterceptor('file'))
  async bulkUploadUserEmails(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
    @Req() req: any
  ): Promise<BulkUploadResponseDto> {
    return await this.userEmailService.bulkUploadUserEmails(file);
  }


  @Public()
   @Post('add')
  async addUser(@Body() body: Partial<UserEmail>): Promise<UserEmail> {
    return await this.userEmailService.addUser(body);
  }

  @Public()
  @Get('all')
  async getAllUsers(): Promise<UserEmail[]> {
    return await this.userEmailService.getAllUsers();
  }

  @Public() 
  @Put('update/:id')
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<UserEmail>
  ): Promise<UserEmail> {
    return await this.userEmailService.updateUser(id, body);
  }

  @Public()
  @Delete('delete/:id')
  async deleteUser(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    return await this.userEmailService.deleteUser(id);
  }

  @Public() 
  @Get(':id')
  async getUserById(@Param('id', ParseIntPipe) id: number): Promise<UserEmail> {
    return await this.userEmailService.getUserById(id);
  }
}