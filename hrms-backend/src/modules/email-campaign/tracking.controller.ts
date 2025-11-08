import { Controller, Get, Param, Res, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SendLogEntity } from './entities/send-log.entity';
import { Response, Request } from 'express';
import { Public } from 'common/decorators/public.decorator';

const PIXEL_GIF = Buffer.from(
  'R0lGODlhAQABAPAAAAAAAAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==',
  'base64',
); 

@Controller('tracking')
export class TrackingController {
  constructor(
    @InjectRepository(SendLogEntity)
    private readonly logRepo: Repository<SendLogEntity>,
  ) {}

  @Public()
  @Get('open/:token')
  async open(@Param('token') token: string, @Req() req: Request, @Res() res: Response) {
    console.log("donnsdn",token);
    
    try {
      const remoteIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || req.ip;
      const ua = req.headers['user-agent'] || 'unknown';

      console.debug(`[tracking] open request token=${token} ip=${remoteIp} ua=${ua}`);

      if (!token) {
        // return pixel even if token missing to avoid exposing info
        return sendPixel(res);
      }

      // Attempt to find by token using findOneBy for clarity
      const log = await this.logRepo.findOneBy({ trackingToken: token });
      if (log) {
        try {
          // Increment open_count and update timestamps
          const newCount = (log.openCount || 0) + 1;
          if (!log.firstOpenedAt) log.firstOpenedAt = new Date();
          log.lastOpenedAt = new Date();
          log.openCount = newCount;
          console.log('log', log);
          await this.logRepo.save(log);
          console.debug(`[tracking] recorded open for id=${log.id} token=${token} newCount=${newCount}`);
        } catch (uerr) {
          console.error('[tracking] failed updating open counts', uerr);
        }
      } else {
        console.debug(`[tracking] token not found: ${token}`);
      }

      return sendPixel(res);
    } catch (err) {
      console.error('[tracking] unexpected error', err);
      // Swallow errors and still return pixel
      return sendPixel(res);
    }
  }
}

function sendPixel(res: Response) {
  res.set({
    'Content-Type': 'image/gif',
    'Content-Length': PIXEL_GIF.length,
    'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
    Pragma: 'no-cache',
    Expires: '0',
  });
  res.status(200).end(PIXEL_GIF);
}
