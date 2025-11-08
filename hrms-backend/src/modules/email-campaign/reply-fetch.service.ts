import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as Imap from 'imap-simple';
import { simpleParser } from 'mailparser';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReplyEntity } from './entities/reply.entity';
import { User } from './Login/entities/user.entity';
 
@Injectable()
export class ReplyTrackerService {
  private readonly logger = new Logger(ReplyTrackerService.name);
 
    private userEmail: string | null = null;
  private userEmailPassword: string | null = null;
 
  constructor(
    @InjectRepository(ReplyEntity)
    private readonly replyRepo: Repository<ReplyEntity>,
    @InjectRepository(User)
    private readonly UserRepo: Repository<User>,
  ) {}
 
  async setUserMail(userId: number) {
    const user = await this.UserRepo.findOne({ where: { id: userId } });
   
    if (!user) throw new NotFoundException(`User not found (id=${userId})`);
    if (!user.email || !user.emailPassword)
      throw new BadRequestException('User email or email password not configured');
   
    this.userEmail = user.email;
    this.userEmailPassword = user.emailPassword;
   
    this.logger.log(`✅ Stored credentials for user: ${user.email}`);
     console.log(this.userEmail,this.userEmailPassword)
  }
 
 
  async checkReplies() {
    console.log(this.userEmail,this.userEmailPassword)
    if (!this.userEmail || !this.userEmailPassword) {
      throw new BadRequestException('No user credentials set. Call setUserMail(id) first.');
    }
console.log(this.userEmail,this.userEmailPassword)
    const config = {
      imap: {
        user: this.userEmail,
        password: this.userEmailPassword,
        host: 'imap.gmail.com',
        port: 993,
        tls: true,
        authTimeout: 5000,
            tlsOptions: { rejectUnauthorized: false }, // 👈 add this line
 
      },
    };
console.log("hii")
 
    try {
      const connection = await Imap.connect(config);
     
      await connection.openBox('INBOX');
     
      const searchCriteria = ['UNSEEN']; // only new replies
      const fetchOptions = { bodies: [''], markSeen: true };
     
      const messages = await connection.search(searchCriteria, fetchOptions);
      console.log(connection,"hi")
      console.log(messages)
 
      const savedReplies = [] as ReplyEntity[];
      for (const item of messages) {
        const all = item.parts.find((part) => part.which === '');
        const parsed = await simpleParser(all.body);
 
        const from = parsed.from?.text;
        const subject = parsed.subject;
        const text = parsed.text;
        const html = parsed.html;
        const inReplyTo = parsed.inReplyTo;
        const messageId = parsed.messageId || parsed.messageId?.toString() || inReplyTo;
 
        // Check for duplicate using messageId or inReplyTo
        const existing = await this.replyRepo.findOne({
          where: [{ messageId: messageId || null }, { inReplyTo: inReplyTo || null }],
        });
 
        if (existing) {
          this.logger.log(`Skipping duplicate reply (messageId=${messageId}, inReplyTo=${inReplyTo})`);
          continue;
        }
 
        // Persist new reply
        const reply = this.replyRepo.create({
          messageId: messageId || null,
          inReplyTo: inReplyTo || null,
          from: from || null,
          subject: subject || null,
          bodyText: text || null,
          bodyHtml: html || null,
        } as Partial<ReplyEntity>);
 
        const saved = await this.replyRepo.save(reply);
        savedReplies.push(saved);
 
        // ✅ Log the reply details
        this.logger.log('📩 New Reply Saved');
        this.logger.log(`From: ${from}`);
        this.logger.log(`Subject: ${subject}`);
        this.logger.log(`MessageId: ${messageId}`);
        this.logger.log(`In-Reply-To: ${inReplyTo}`);
        this.logger.log('------------------------------------');
      }
 
      await connection.end();
      return savedReplies;
 
    } catch (error) {
      this.logger.error('Error fetching replies:', error);
      throw error;
    }
  }
}