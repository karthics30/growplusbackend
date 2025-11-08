import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as Imap from 'imap-simple';
import { simpleParser } from 'mailparser';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull } from 'typeorm';
import { ReplyEntity } from './entities/reply.entity';
import { User } from './Login/entities/user.entity';
import { SendLogEntity } from './entities/send-log.entity';

@Injectable()
export class ReplyTrackerService {
  private readonly logger = new Logger(ReplyTrackerService.name);
  private isRunning = false;

  constructor(
    @InjectRepository(ReplyEntity)
    private readonly replyRepo: Repository<ReplyEntity>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(SendLogEntity)
    private readonly logRepo: Repository<SendLogEntity>,
  ) {}

  /**
   * Main function to check replies for all users
   */
  async checkReplies(): Promise<ReplyEntity[]> {
      console.log("users");

    // if (this.isRunning) {
    //   this.logger.log('Another instance is already running, skipping this run.');
    //   return [];
    // }

    this.isRunning = true;
    const allSavedReplies: ReplyEntity[] = [];

    try {
      // Fetch all users who have email credentials
      const users = await this.userRepo.find({
        where: { email: Not(IsNull()), emailPassword: Not(IsNull()) },
      });
      if (!users.length) {
        this.logger.log('No users with configured email credentials found.');
        return [];
      }

      for (const user of users) {
        this.logger.log(`🔹 Checking replies for user: ${user.email}`);

        const config = {
          imap: {
            user: user.email,
            password: user.emailPassword,
            host: 'imap.gmail.com',
            port: 993,
            tls: true,
            authTimeout: 5000,
            tlsOptions: { rejectUnauthorized: false },
          },
        };

        try {
          const connection = await Imap.connect(config);
          await connection.openBox('INBOX');

          const searchCriteria = ['UNSEEN'];
          const fetchOptions = { bodies: [''], markSeen: true };
          const messages = await connection.search(searchCriteria, fetchOptions);

          for (const item of messages) {
            const all = item.parts.find((part) => part.which === '');
            if (!all) continue;

            const parsed = await simpleParser(all.body);

            const from = parsed.from?.text || '';
            const subject = parsed.subject || '';
            const text = parsed.text || '';
            const html = parsed.html || '';
            const inReplyTo = parsed.inReplyTo || '';
            const messageId = parsed.messageId || inReplyTo || '';
            // Extract ReplyToken and CampaignID from email body
            const tokenMatch = text.match(/ReplyToken:\s*(\S+)/);
            const campaignMatch = text.match(/CampaignID:\s*(\d+)/);
            const trackingToken = tokenMatch ? tokenMatch[1] : null;
            const campaignId = campaignMatch ? parseInt(campaignMatch[1], 10) : null;

            // Find original send log using inReplyTo or tracking token
            let originalLog: SendLogEntity | null = null;
            if (inReplyTo) {
              originalLog = await this.logRepo.findOne({ where: { messageId: inReplyTo } });
            }
            if (!originalLog && trackingToken) {
              originalLog = await this.logRepo.findOne({ where: { trackingToken } });
            }

            // Skip duplicate replies
            const existing = await this.replyRepo.findOne({
              where: [{ messageId: messageId || null }, { inReplyTo: inReplyTo || null }],
            });
            if (existing) {
              this.logger.log(`⚠️ Skipping duplicate reply: ${messageId || inReplyTo}`);
              continue;
            }

            // Create reply entity
            const reply = this.replyRepo.create({
              sendLog: originalLog || null,
              messageId: messageId || null,
              inReplyTo: inReplyTo || null,
              campaignId: campaignId || originalLog?.campaign?.id || null,
              from: from || null,
              subject: subject || null,
              bodyText: text || null,
              bodyHtml: html || null,
              trackingToken: trackingToken || null
            });

            try {
              const saved = await this.replyRepo.save(reply);
              allSavedReplies.push(saved);

              this.logger.log(`✅ Saved reply for user ${user.email}, CampaignID: ${reply.campaignId}`);
              this.logger.log(`From: ${from}, Subject: ${subject}, MessageId: ${messageId}, In-Reply-To: ${inReplyTo}`);
            } catch (err) {
              this.logger.error(`❌ Failed to save reply for user ${user.email}:`, err);
            }
          }

          await connection.end();
        } catch (error) {
          this.logger.error(`Error fetching replies for user ${user.email}:`, error);
        }
      }

      return allSavedReplies;
    } finally {
      this.isRunning = false;
    }
  }
}
