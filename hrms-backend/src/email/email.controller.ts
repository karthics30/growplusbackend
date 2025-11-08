import {
  Controller,
  Post,
  Body,
  Get,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EmailService } from './email.service';
import { CreateEmailDto } from './dto/create-email.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { Public } from 'common/decorators/public.decorator';
import { MailService } from 'common/modules/services/mail.service';
import { BaseController } from 'base.controller';

@Controller('otp')
export class EmailController extends BaseController {
  constructor(
    private readonly emailService: EmailService,
    private readonly mailService: MailService,
  ) {
    super();
  }

  @Public()
  @Get('test')
  testEndpoint() {
    return { message: 'Test endpoint is working!' };
  }

  @Public()
  @Post('generate')
  async generateOtp(@Body() createEmailDto: CreateEmailDto) {
    const { email } = createEmailDto;

    if (!email || !email.includes('@')) {
      throw new BadRequestException('Invalid email address');
    }

    const otp = this.emailService.generateOtp();
    this.emailService.storeOtp(email, otp);

    try {
      await this.emailService.sendOtpEmail(email, otp);
      return this.formatSuccessResponse(
        null,
        HttpStatus.OK,
        'OTP sent successfully',
      );
    } catch (error) {
      throw new BadRequestException('Failed to send email', error);
    }
  }
  @Public()
  @Post('verify')
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    // Use DTO here
    const { email, otp } = verifyOtpDto; // Destructure email and otp

    if (!email || !otp) {
      throw new BadRequestException('Invalid input');
    }

    const isValid = this.emailService.verifyOtp(email, otp);

    if (!isValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    this.emailService.clearOtp(email);
    return this.formatSuccessResponse(
      null,
      HttpStatus.OK,
      'OTP verified successfully',
    );
  }
  @Public()
  @Post('resend')
  async resendOtp(@Body() createEmailDto: CreateEmailDto) {
    const { email } = createEmailDto;

    if (!email || !email.includes('@')) {
      throw new BadRequestException('Invalid email address');
    }

    try {
      await this.emailService.resendOtp(email);
      return this.formatSuccessResponse(
        null,
        HttpStatus.OK,
        'OTP resent successfully',
      );
    } catch (error) {
      throw new BadRequestException('Failed to resend OTP', error);
    }
  }
}
