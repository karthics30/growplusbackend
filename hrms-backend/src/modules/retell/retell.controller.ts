import { Controller, Post, Body, Headers } from '@nestjs/common';
import { RetellService } from './retell.service';
import { ApiTags } from '@nestjs/swagger';
import { Public } from 'common/decorators/public.decorator';

@Controller('retell')
@ApiTags('Retell')
export class RetellController {
  constructor(private readonly retellService: RetellService) {}

  @Public()
  @Post('start-call')
  async startCall(@Body() body: { phoneNumber: string }) {
    const { phoneNumber } = body;
    console.log(phoneNumber, 'phone number');
    const result = await this.retellService.startCall(phoneNumber);
    return { message: 'Call initiated', result };
  }

  @Public()
  @Post('start-batch-call')
  async startBatchCall(@Body() body: any) {
    console.log('📞 Received batch call payload:', body);
    return await this.retellService.startBatchCall(body);
  }

  // ✅ NEW ENDPOINT — called by Retell when a call ends
  @Public()
  @Post('webhook')
  async handleWebhook(
    @Body() body: any,
    @Headers('x-retell-signature') signature: string,
  ) {
    console.log('📞 Retell Webhook received:', body);
    await this.retellService.saveCallData(body);
    return { success: true };
  }
}
