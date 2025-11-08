import { Controller, Post, Body, Headers, Req, Get, HttpStatus, HttpException, Param } from '@nestjs/common';
import { EmailCampaignService } from './email-campaign.service';
import { Request } from 'express';
import { Public } from 'common/decorators/public.decorator';
import { Cron } from '@nestjs/schedule';
import { ReplyTrackerService } from './reply-fetch.service';

/**
 * Generic inbound endpoint. Designed to accept provider webhooks (Mailgun/SendGrid/Postmark)
 * or a simple JSON payload with email headers/body. The service will try to map the inbound
 * message to an existing send-log using In-Reply-To, References or envelope recipient/token.
 */
@Controller('campaign')
export class InboundController {
  constructor(private readonly campaignService: EmailCampaignService,private readonly replyTracker: ReplyTrackerService) {}

  @Public()
  @Post('inbound')

  async inbound(@Req() req: Request, @Body() body: any, @Headers() headers: any) {
    // Pass raw body/headers to service for mapping
    const payload = {
      headers: headers || {},
      body: body || {},
      raw: (req as any).rawBody || undefined,
    };

    console.log('Inbound payload received:', payload);

    const res = await this.campaignService.handleInboundEmail(payload);
    return { success: true, mapped: !!res, details: res };
  }

    // @Public()
//  @Get('set-user/:id')
//   async setUserMail(@Param('id') id: number) {
//     console.log(id,'ididididid')
//     try {
//       await this.replyTracker.setUserMail(id);
 
//       return {
//         message: `✅ User credentials stored successfully for ID ${id}`,
//       };
//     } catch (error) {
//       throw new HttpException(
//         {
//           status: HttpStatus.BAD_REQUEST,
//           message: error || 'Failed to set user mail',
//         },
//         HttpStatus.BAD_REQUEST,
//       );
//     }
//   }

  // Run every 2 minutes at second 0 (cron format with seconds)
 @Cron('*/5 * * * * *')
  // @Cron('*/25 * * * * *') // every 2 minutes
  async run() {
    try {
      const saved = await this.replyTracker.checkReplies();
      const count = Array.isArray(saved) ? saved.length : 0;
      console.log(`Cron: checkReplies completed, saved ${count} new reply(ies)`);
    } catch (error) {
      console.error('Cron: checkReplies failed', error);
    }
  }

  @Public()
   @Get('check')
  async checkReplies() {
    return await this.replyTracker.checkReplies();
  }


 @Get('getfetchreplies')
@Public()
async getfetchreplies() {
  const list = await this.campaignService.getfetchreplies();
  return {
    success: true,
    statusCode: HttpStatus.OK,
    message: 'Replies fetched successfully',
    data: list,
  };
}

}
