import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { MailService } from 'common/modules/services/mail.service';
import { TemplateEntity } from './entities/template.entity';
import { SendLogEntity } from './entities/send-log.entity';
import { UserEmail } from './entities/user_email.entity';
import { ReplyEntity } from './entities/reply.entity';
import { CreateCampaignEntity } from './entities/create-campaign.entity';

@Injectable()
export class EmailCampaignService {
  constructor(
    private readonly mailService: MailService,
    @InjectRepository(TemplateEntity)
    private readonly templateRepo: Repository<TemplateEntity>,
    @InjectRepository(SendLogEntity)
    private readonly logRepo: Repository<SendLogEntity>,
    @InjectRepository(ReplyEntity)
    private readonly replyRepo: Repository<ReplyEntity>,
    @InjectRepository(UserEmail)
    private readonly userEmailRepo: Repository<UserEmail>,
    @InjectRepository(ReplyEntity)
    private readonly getfetchrepliesRepo: Repository<ReplyEntity>,
    @InjectRepository(CreateCampaignEntity)
    private readonly campaignRepo: Repository<CreateCampaignEntity>,
  ) { }

  // ✅ Create new campaign
  async createCampaign(dto: { CampaignName: string; Desc?: string }) {
    const newCampaign = this.campaignRepo.create({
      ...dto,
      isActive: true, // ✅ Default active
    });
    return await this.campaignRepo.save(newCampaign);
  }


  // ✅ Update existing campaign
  async updateCampaign(id: number, dto: Partial<CreateCampaignEntity>) {
    const campaign = await this.campaignRepo.findOne({ where: { id } });
    if (!campaign)
      throw new NotFoundException(`Campaign with id ${id} not found`);

    Object.assign(campaign, dto); // ✅ includes isActive if provided
    return await this.campaignRepo.save(campaign);
  }

  // ✅ Delete campaign
  async deleteCampaign(id: number) {
    const result = await this.campaignRepo.delete(id);
    if (result.affected === 0)
      throw new NotFoundException(`Campaign with id ${id} not found`);
    return { success: true };
  }

  // ✅ Get all campaigns
  async getAllCampaigns() {
    return await this.campaignRepo.find({
      where: { isActive: true }, // ✅ Only active campaigns
      order: { sentAt: 'DESC' },
    });
  }

  async createTemplate(template: Partial<TemplateEntity>) {
    if (!template?.name) {
      throw new BadRequestException('Template name is required');
    }

    // ✅ Step 1: Validate campaign ID
    if (!template?.campaignId) {
      throw new BadRequestException('Campaign ID is required');
    }

    // ✅ Step 2: Check campaign existence
    const campaign = await this.campaignRepo.findOne({
      where: { id: template.campaignId },
    });
    if (!campaign) {
      throw new BadRequestException(
        `No campaign found with ID ${template.campaignId}`,
      );
    }

    // ✅ Step 3: Prevent duplicate template name (within same campaign)
    const existing = await this.templateRepo.findOne({
      where: {
        name: template.name,
        campaignId: template.campaignId,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Template '${template.name}' already exists for this campaign.`,
      );
    }

    // ✅ Step 4: Create and save
    const newTemplate = this.templateRepo.create({
      ...template,
      campaign, // attach full relation
    });

    return await this.templateRepo.save(newTemplate);
  }

  async listTemplates() {
    const templates = await this.templateRepo.find({
      relations: ['campaign'],
      order: { createdAt: 'DESC' },
    });

    return {
      success: true,
      message: 'All templates fetched successfully',
      data: templates,
    };
  }

  async listTemplatesByCampaign(campaignId: number) {
    const campaign = await this.campaignRepo.findOne({
      where: { id: campaignId },
    });
    if (!campaign) {
      throw new NotFoundException(`Campaign ID ${campaignId} not found`);
    }

    const templates = await this.templateRepo.find({
      where: { campaign: { id: campaignId } },
      order: { createdAt: 'DESC' },
    });

    return {
      message: templates.length
        ? 'Templates fetched successfully'
        : 'No templates found for this campaign',
      data: templates,
    };
  }


  async getfetchreplies() {
    return await this.getfetchrepliesRepo.find();
  }

  async getTemplate(name: string) {
    return await this.templateRepo.findOne({ where: { name } });
  }

  async updateTemplate(id: number, changes: Partial<TemplateEntity>) {
    const tpl = await this.templateRepo.findOne({ where: { id } as any });
    if (!tpl) {
      throw new BadRequestException('Template not found');
    }
    Object.assign(tpl, changes);
    return await this.templateRepo.save(tpl);
  }

  async deleteTemplate(id: number) {
    const tpl = await this.templateRepo.findOne({ where: { id } as any });
    if (!tpl) {
      throw new BadRequestException('Template not found');
    }
    await this.templateRepo.remove(tpl);
    return { message: 'Template deleted' };
  }

  async listSendLogs(campaignId: number) {
    return await this.logRepo.find({
      where: { campaign: { id: campaignId } }, // assumes relation exists
      relations: ['campaign'], // optional, if you want campaign details
      order: { sentAt: 'DESC' },
    });
  }



  async getStats() {
    const totalCampaigns = await this.templateRepo.count();
    const sent = await this.logRepo.count();
    const success = await this.logRepo.count({ where: { status: 'SENT' } });
    const failed = await this.logRepo.count({ where: { status: 'FAILED' } });
    return { totalCampaigns, success, failed, sent };
  }

  async sendCampaign(
    options: {
      to: string | string[];
      subject?: string;
      text?: string;
      templateName?: string;
      templateData?: { [k: string]: any };
    },
    campaignId?: number, // ✅ add optional campaignId
    id?: number,
  ) {
    const { to, subject, text, templateName, templateData } = options;

    if (!to) {
      throw new BadRequestException('Recipient (to) is required');
    }

    let finalSubject = subject || 'Notification from HRMS';
    let finalHtml = '';
    let mappedAttachments: any[] | undefined = undefined;
    console.log(templateName, "templateNametemplateNametemplateName");

    // ✅ Load template if present
    if (templateName) {
      const template = await this.getTemplate(templateName);
      console.log(template, "template");

      if (!template) {
        throw new BadRequestException('Template not found: ' + templateName);
      }

      finalSubject = template.subject || finalSubject;

      // Replace {{key}} placeholders
      finalHtml = template.html.replace(/{{\s*([^}]+)\s*}}/g, (_, key) => {
        const v = templateData?.[key.trim()];
        return v == null ? '' : String(v);
      });

      if ((template as any).attachments && Array.isArray((template as any).attachments)) {
        mappedAttachments = (template as any).attachments.map((a: any) => ({
          filename: a.originalName || a.filename,
          path: process.env.API_BASE_URL + a.path,
          contentType: a.mimeType,
        }));
      }
    } else if (text) {
      finalHtml = `<div style="font-family: Arial; line-height:1.6">${text}</div>`;
    }

    //const pixelHtml = `<img src="https://9gfwq1h7-3000.inc1.devtunnels.ms/api/tracking/open/${token}" width="1" height="1" style="display:none" alt=""/>`;

    // ✅ Send to multiple recipients (individualized)
    if (Array.isArray(to) && to.length > 1) {
      const results: { to: string; status: string; error?: string }[] = [];
      for (const recipientEmail of to) {
        const token = uuidv4();
        const baseUrl = (process.env.TRACKING_BASE_URL || '').replace(/\/$/, '');
        const pixelHtml = `<img src="${baseUrl}/tracking/open/${token}?t=${Date.now()}" width="1" height="1" style="display:none" alt=""/>`;
        const htmlWithPixel = finalHtml + pixelHtml;

        try {
          const info = await this.mailService.sendMail(recipientEmail, finalSubject, '', htmlWithPixel, undefined, undefined, mappedAttachments);
          const messageId = info?.messageId || null;

          // log success for this recipient with tracking metadata
          try {
            await this.logRepo.save({
              recipient: recipientEmail,
              status: 'SENT',
              templateName: templateName || null,
              subject: finalSubject,
              trackingToken: token,
              messageId,
              campaign: campaignId ? { id: campaignId } : null,
            });
          } catch (logErr) {
            // eslint-disable-next-line no-console
            console.error('Failed to write send log for', recipientEmail, logErr);
          }
          results.push({ to: recipientEmail, status: 'SENT' });
        } catch (err) {
          const msg = String((err as any)?.message || err);
          try {
            await this.logRepo.save({
              recipient: recipientEmail,
              status: 'FAILED',
              templateName: templateName || null,
              subject: finalSubject,
              trackingToken: token,
              error: msg,
            });
          } catch (logErr) {
            // eslint-disable-next-line no-console
            console.error('Failed to write send log after failure for', recipientEmail, logErr);
          }
          results.push({ to: recipientEmail, status: 'FAILED', error: msg });
        }
      }

      return { message: `Processed ${results.length} recipients`, results };
    }

    // ✅ Single recipient
    const recipient = Array.isArray(to) ? to[0] : to;

    try {
      const token = uuidv4();
      const baseUrl = (process.env.TRACKING_BASE_URL || process.env.PUBLIC_URL || 'http://localhost:3000').replace(/\/$/, '');
      const pixelHtml = `<img src="${process.env.TRACKING_BASE_URL || 'https://ttipl-uat.com/growplus-backend/api'}/tracking/open/${token}" width="1" height="1" style="display:none" alt=""/>`;
      const htmlWithPixel = finalHtml + pixelHtml;
      console.log("htmlWithPixelhtmlWithPixel", htmlWithPixel);


      const info = await this.mailService.sendMail(recipient, finalSubject, '', htmlWithPixel, undefined, undefined, mappedAttachments);
      const messageId = info?.messageId || null;

      // persist success log with tracking data
      try {
        await this.logRepo.save({
          recipient,
          status: 'SENT',
          templateName: templateName || null,
          subject: finalSubject,
          trackingToken: token,
          messageId,
          campaign: campaignId ? { id: campaignId } : null,
        });
      } catch (logErr) {
        // eslint-disable-next-line no-console
        console.error('Failed to write send log:', logErr);
      }

      return { message: 'Email queued/sent' };
    } catch (err) {
      await this.logRepo.save({
        recipient,
        status: 'FAILED',
        templateName,
        subject: finalSubject,
        trackingToken: uuidv4(),
        error: String((err as any)?.message || err),
        campaign: campaignId ? { id: campaignId } : null,
      });

      throw new BadRequestException('Failed to send campaign email: ' + err);
    }
  }

  // ✅ Find campaign by ID (used in controller send)
  async findCampaignById(id: number): Promise<CreateCampaignEntity> {
    const campaign = await this.campaignRepo.findOne({
      where: { id },
      relations: ['templates'], // optional: preload related templates
    });

    if (!campaign) {
      throw new NotFoundException(`Campaign with ID ${id} not found`);
    }

    return campaign;
  }

  async getAllUserEmails() {
    return await this.userEmailRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Handle inbound email webhook/payload. Attempts to map the inbound message
   * to an existing send log (by tracking token in envelope, In-Reply-To or References, or fallback heuristics).
   */
  async handleInboundEmail(payload: any) {
    const headers = payload.headers || {};
    const body = payload.body || {};

    const normalize = (h: string) => {
      if (!h) return undefined;
      return String(h).trim();
    };

    const getHeader = (name: string) => {
      return (
        headers[name] ||
        headers[name.toLowerCase()] ||
        headers[name.toUpperCase()]
      );
    };

    const rawInReplyTo = normalize(
      getHeader('in-reply-to') ||
      body['in-reply-to'] ||
      body.inReplyTo ||
      getHeader('In-Reply-To'),
    );
    const rawMessageId = normalize(
      getHeader('message-id') ||
      body['message-id'] ||
      body.messageId ||
      getHeader('Message-Id'),
    );
    const rawReferences = normalize(
      getHeader('references') || body.references || getHeader('References'),
    );
    const from = normalize(
      getHeader('from') ||
      body.from ||
      (body.sender && body.sender.address) ||
      (body.from &&
        body.from.value &&
        body.from.value[0] &&
        body.from.value[0].address),
    );
    const subject = normalize(getHeader('subject') || body.subject || '');
    const text = body.text || body.plain || body.body || '';
    const html = body.html || '';

    // Try envelope / recipient tokens (providers often expose envelope or recipient)
    const envelopeRecipient =
      body.recipient ||
      body.to ||
      (payload.envelope && payload.envelope.to) ||
      getHeader('to');

    // helper to extract UUID token if present
    const extractUuid = (s?: string) => {
      if (!s) return null;
      const m = String(s).match(
        /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/,
      );
      return m ? m[0] : null;
    };

    let mappedLog: SendLogEntity | null = null;

    // 1) check envelope recipient for token
    const tokenFromEnvelope = extractUuid(String(envelopeRecipient || ''));
    if (tokenFromEnvelope) {
      mappedLog = await this.logRepo.findOne({
        where: { trackingToken: tokenFromEnvelope } as any,
      });
    }

    // 2) check In-Reply-To header matches our messageId
    if (!mappedLog && rawInReplyTo) {
      const cleaned = rawInReplyTo.replace(/[<>]/g, '');
      mappedLog = await this.logRepo.findOne({
        where: { messageId: cleaned } as any,
      });
    }

    // 3) check References header for any known messageId
    if (!mappedLog && rawReferences) {
      const refs = rawReferences
        .split(/\s+/)
        .map((r) => r.replace(/[<>]/g, ''));
      for (const r of refs) {
        const found = await this.logRepo.findOne({
          where: { messageId: r } as any,
        });
        if (found) {
          mappedLog = found;
          break;
        }
      }
    }

    // 4) Fallback: try match by recipient/from and subject similarity (last sent)
    if (!mappedLog && from) {
      // try to find sends to this from address (reverse mapping) - recipient stored as text
      const qb = this.logRepo
        .createQueryBuilder('log')
        .where('log.recipient ILIKE :from', { from: `%${from}%` })
        .orderBy('log.sent_at', 'DESC')
        .limit(5);
      const candidates = await qb.getMany();
      if (candidates && candidates.length) {
        // choose first where subject matches ignoring prefixes like Re:, Fwd:
        const normalizeSubject = (s = '') =>
          s.replace(/^\s*(re:\s*|fwd:\s*)+/i, '').trim();
        const incoming = normalizeSubject(subject || '');
        for (const c of candidates) {
          const s = normalizeSubject(c.subject || '');
          if (
            incoming &&
            s &&
            incoming.toLowerCase().includes(s.toLowerCase())
          ) {
            mappedLog = c;
            break;
          }
        }
        if (!mappedLog) mappedLog = candidates[0];
      }
    }

    // Persist reply record
    const reply = this.replyRepo.create({
      sendLog: mappedLog || null,
      messageId: rawMessageId,
      inReplyTo: rawInReplyTo,
      from,
      subject,
      bodyText: typeof text === 'string' ? text : JSON.stringify(text),
      bodyHtml: typeof html === 'string' ? html : JSON.stringify(html),
    });
    const saved = await this.replyRepo.save(reply);

    if (mappedLog) {
      mappedLog.repliedAt = new Date();
      await this.logRepo.save(mappedLog);
    }

    return { replyId: saved.id, mappedSendLogId: mappedLog?.id ?? null };
  }

  /**
   * Return replies with optional filters (recipient, templateName) and pagination
   */
  async listReplies(filters?: {
    recipient?: string;
    templateName?: string;
    limit?: number;
    offset?: number;
  }) {
    const qb = this.logRepo
      .createQueryBuilder('log')
      .where('log.replied_at IS NOT NULL')
      .orderBy('log.replied_at', 'DESC');

    if (filters?.recipient) {
      qb.andWhere('log.recipient ILIKE :recipient', {
        recipient: `%${filters.recipient}%`,
      });
    }
    if (filters?.templateName) {
      qb.andWhere('log.template_name = :templateName', {
        templateName: filters.templateName,
      });
    }
    if (typeof filters?.limit === 'number') qb.limit(filters.limit);
    if (typeof filters?.offset === 'number') qb.offset(filters.offset);

    return await qb.getMany();
  }

  async getRepliesBySendLog(sendLogId: number) {
    return await this.replyRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.sendLog', 'log')
      .where('log.id = :id', { id: sendLogId })
      .orderBy('r.received_at', 'DESC')
      .getMany();
  }

  async countRepliesForSendLog(sendLogId: number) {
    const res = await this.replyRepo
      .createQueryBuilder('r')
      .leftJoin('r.sendLog', 'log')
      .where('log.id = :id', { id: sendLogId })
      .getCount();
    return res;
  }

async getCampaignLogStats(campaignId: number) {
  // --- Step 1: Fetch logs for this campaign
  const logs = await this.logRepo.find({
    where: { campaign: { id: campaignId } },
    relations: ['campaign'],
  });

  if (!logs.length) {
    return {
      campaignId,
      sentCount: 0,
      failedCount: 0,
      openCount: 0,
      replyCount: 0,
    };
  }

  // --- Helper to extract clean email
  const extractEmail = (str?: string) => {
    if (!str) return '';
    const match = str.match(/<([^>]+)>/); // extract text inside <>
    if (match) return match[1].trim().toLowerCase();
    return str.replace(/["<>]/g, '').trim().toLowerCase();
  };

  // --- Step 2: Extract recipient emails for this campaign
  const recipientEmails = [...new Set(logs.map((log) => extractEmail(log.recipient)))];

  // --- Step 3: Fetch all replies (for all campaigns)
  const allReplies = await this.getfetchrepliesRepo.find();

  // --- Step 4: Match replies where reply.from matches campaign recipient
  const matchedReplies = allReplies.filter((reply) => {
    const fromEmail = extractEmail(reply.from);
    return recipientEmails.includes(fromEmail);
  });

  // --- Step 5: Cross-campaign email check
  // Find if same reply email is used across multiple campaigns
  const allLogs = await this.logRepo.find({ relations: ['campaign'] });
  const allRecipientMap = allLogs.reduce<Record<string, Set<number>>>((acc, log) => {
    const email = extractEmail(log.recipient);
    if (!acc[email]) acc[email] = new Set();
    acc[email].add(log.campaignId);
    return acc;
  }, {});

  const duplicateEmails = Object.entries(allRecipientMap)
    .filter(([_, campaigns]) => campaigns.size > 1)
    .map(([email, campaigns]) => ({ email, campaigns: Array.from(campaigns) }));

  if (duplicateEmails.length > 0) {
    console.log('⚠️  Duplicate reply emails found across campaigns:');
    duplicateEmails.forEach((d) => {
      console.log(`   • ${d.email} found in campaigns [${d.campaigns.join(', ')}]`);
    });
  }

  // --- Step 6: Basic stats
  const sentCount = logs.filter((log) => log.status === 'SENT').length;
  const failedCount = logs.filter((log) => log.status === 'FAILED').length;
  const openCount = logs.filter((log) => log.openCount > 0).length;

  return {
    campaignId,
    sentCount,
    failedCount,
    openCount,
    replyCount: matchedReplies.length,
  };
}







}
