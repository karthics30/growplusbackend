import {
  Controller,
  Post,
  Put,
  Delete,
  Body,
  Get,
  Query,
  Headers,
  Param,
  ParseIntPipe,
  BadRequestException,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
  UploadedFiles,
  NotFoundException,
} from '@nestjs/common';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsArray,
  IsObject,
  ValidateNested,
  IsEmail,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { EmailCampaignService } from './email-campaign.service';
import { BaseController } from 'base.controller';
import { Public } from 'common/decorators/public.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { Type } from 'class-transformer';
import { HasRecipients } from './validators/has-recipients.validator';
 
class CreateTemplateDto {
  @IsString()
  @IsNotEmpty()
  name: string;
 
  @IsString()
  @IsOptional()
  subject?: string;
 
  @IsString()
  @IsNotEmpty()
  html: string;
 
  // ✅ Add this so ValidationPipe allows campaignId
  @IsNotEmpty()
  @Type(() => Number) // 👈 ensures proper number conversion for form-data
  @IsNumber()
  campaignId: number;
}
 
class UpdateTemplateDto {
  @IsString()
  @IsOptional()
  name?: string;
 
  @IsString()
  @IsOptional()
  subject?: string;
 
  @IsString()
  @IsOptional()
  html?: string;
 
  @IsOptional() // ✅ make optional
  @Type(() => Number)
  @IsNumber({}, { message: 'campaignId must be a number' })
  campaignId?: number; // ✅ use optional number
}
 
class RecipientDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;
 
  @IsString()
  @IsOptional()
  name?: string;
}
export class SendCampaignDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @HasRecipients()
  to?: string[];
 
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecipientDto)
  recipients?: RecipientDto[];
 
  @IsOptional()
  @IsString()
  subject?: string;
 
  @IsOptional()
  @IsString()
  text?: string;
 
  @IsOptional()
  @IsString()
  templateName?: string;
 
  @IsOptional()
  @IsObject()
  templateData?: Record<string, any>;
 
  @IsNotEmpty()
  @Type(() => Number) // 👈 ensures proper number conversion for form-data
  @IsNumber()
  campaignId: number;
 
  @IsNotEmpty()
  @Type(() => Number) // 👈 ensures proper number conversion for form-data
  @IsNumber()
  id: number;
 
}
 
// ✅ DTOs for Create / Update Campaign
class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  CampaignName: string;
 
  @IsString()
  @IsOptional()
  Desc?: string;
}
 
class UpdateCampaignDto {
  @IsString()
  @IsOptional()
  CampaignName?: string;
 
  @IsString()
  @IsOptional()
  Desc?: string;

    @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
 
@Controller('campaign')
export class EmailCampaignController extends BaseController {
  constructor(private readonly campaignService: EmailCampaignService) {
    super();
  }
 
  // ✅ CREATE CAMPAIGN
  @Post('create-campaign')
  @Public()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async createCampaign(@Body() dto: CreateCampaignDto) {
    const campaign = await this.campaignService.createCampaign(dto);
    return this.formatSuccessResponse(
      campaign,
      HttpStatus.CREATED,
      'Campaign created successfully',
    );
  }
 
  // ✅ UPDATE CAMPAIGN
  @Put('update-campaign/:id')
  @Public()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async updateCampaign(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCampaignDto,
  ) {
    const updated = await this.campaignService.updateCampaign(id, dto);
    return this.formatSuccessResponse(
      updated,
      HttpStatus.OK,
      'Campaign updated successfully',
    );
  }
 
  // ✅ DELETE CAMPAIGN
  @Delete('delete-campaign/:id')
  @Public()
  async deleteCampaign(@Param('id', ParseIntPipe) id: number) {
    const res = await this.campaignService.deleteCampaign(id);
    return this.formatSuccessResponse(
      res,
      HttpStatus.OK,
      'Campaign deleted successfully',
    );
  }
 
  // ✅ GET ALL CAMPAIGNS
  @Get('get-campaigns')
  @Public()
  async getAllCampaigns() {
    const campaigns = await this.campaignService.getAllCampaigns();
    return this.formatSuccessResponse(
      campaigns,
      HttpStatus.OK,
      'Campaigns fetched successfully',
    );
  }
 
 @Post('template')
@Public()
@UsePipes(new ValidationPipe({ whitelist: true }))
@UseInterceptors(
  FilesInterceptor('attachments', 10, {
    storage: diskStorage({
      destination: (req, file, cb) => {
        const uploadDir = path.join(process.cwd(), 'uploads', 'templates');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
      },
      filename: (req, file, cb) => {
        const timestamp = Date.now();
        const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        const finalName = `${timestamp}_${safeName}`;
        cb(null, finalName);
      },
    }),
  }),
)
async createTemplate(
  @Body() body: CreateTemplateDto,
  @UploadedFiles() files?: Express.Multer.File[],
) {
  const publicDir = path.join(process.cwd(), 'public', 'templates');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
 
  // Save copy to public
  for (const f of files || []) {
    fs.copyFileSync(f.path, path.join(publicDir, f.filename));
  }
 
  const attachments = (files || []).map((f) => ({
    originalName: f.originalname,
    filename: f.filename,
    path: `/public/templates/${f.filename}`, // Use public URL path
    mimeType: f.mimetype,
    size: f.size,
  }));
 
  const tpl = await this.campaignService.createTemplate({
    name: body.name,
    subject: body.subject || 'No subject',
    html: body.html,
    campaignId: body.campaignId,
    attachments: attachments.length ? attachments : null,
  });
 
  return this.formatSuccessResponse(tpl, HttpStatus.CREATED, 'Template created successfully');
}
 
 
 @Put('template/:id')
@Public()
@UseInterceptors(
  FilesInterceptor('attachments', 10, {
    storage: diskStorage({
      destination: (req, file, cb) => {
        const uploadDir = path.join(process.cwd(), 'uploads', 'templates');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
      },
      filename: (req, file, cb) => {
        const timestamp = Date.now();
        const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        const finalName = `${timestamp}_${safeName}`;
        cb(null, finalName);
      },
    }),
  }),
)
async updateTemplate(
  @Param('id', ParseIntPipe) id: number,
  @Body() body: UpdateTemplateDto,
  @UploadedFiles() files?: Express.Multer.File[],
) {
  const campaignId = Number(body.campaignId);
  if (!campaignId) throw new BadRequestException('campaignId is required');
 
  const publicDir = path.join(process.cwd(), 'public', 'templates');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
 
  for (const f of files || []) {
    fs.copyFileSync(f.path, path.join(publicDir, f.filename));
  }
 
  const attachments = (files || []).map((f) => ({
    originalName: f.originalname,
    filename: f.filename,
    path: `/public/templates/${f.filename}`,
    mimeType: f.mimetype,
    size: f.size,
  }));
 
  const updated = await this.campaignService.updateTemplate(id, {
    ...body,
    campaignId,
    ...(attachments.length ? { attachments } : {}),
  });
 
  return this.formatSuccessResponse(updated, HttpStatus.OK, 'Template updated successfully');
}
 
 
  // ✅ Delete template
  @Delete('template/:id')
  @Public()
  async deleteTemplate(@Param('id', ParseIntPipe) id: number) {
    const res = await this.campaignService.deleteTemplate(id);
    return this.formatSuccessResponse(res, HttpStatus.OK, 'Template deleted');
  }
 
  @Get('templates')
  @Public()
  @ApiQuery({
    name: 'campaignId',
    required: false,
    description: 'Campaign ID to filter templates',
    example: 1,
  })
 async listTemplates(@Query('campaignId') campaignId?: string) {
  const id = campaignId ? Number(campaignId) : undefined;
 
  const list = id
    ? await this.campaignService.listTemplatesByCampaign(id)
    : await this.campaignService.listTemplates();
 
  return this.formatSuccessResponse(list, HttpStatus.OK);
}
 
 @Post('send')
  @Public()
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async sendCampaign(@Body() body: SendCampaignDto & { campaignId: number }) {
    const { campaignId, recipients, to, templateName, id } = body;
 
    // ✅ Validate campaignId
    if (!campaignId) {
      throw new BadRequestException('campaignId is required in request body');
    }
 
    // ✅ Check at least one recipient
    const hasRecipients = recipients && recipients.length > 0;
    const hasTo = to && to.length > 0;
 
    if (!hasRecipients && !hasTo) {
      throw new BadRequestException(
        'At least one recipient is required (either in to[] or recipients[])',
      );
    }
 
    // ✅ Verify campaign exists
    const campaign = await this.campaignService.findCampaignById(campaignId);
    if (!campaign) {
      throw new BadRequestException(`Campaign ID ${campaignId} not found`);
    }
 
    const results = [];
 
    // ✅ Handle recipients array
    if (hasRecipients) {
      for (const recipient of recipients) {
        const campaignData = {
          ...body,
          to: recipient.email,
          templateData: {
            ...body.templateData,
            name: recipient.name || '',
          },
        };
 
        const res = await this.campaignService.sendCampaign(
          campaignData,
          campaignId,
          id
        );
        results.push({ email: recipient.email, ...res });
      }
    } else {
      // ✅ Handle simple to[] array
      const campaignData = { ...body, to };
      const res = await this.campaignService.sendCampaign(
        campaignData,
        campaignId,
      );
      results.push(res);
    }
 
    return this.formatSuccessResponse(
      {
        message: `Processed ${results.length} recipients`,
        results,
      },
      HttpStatus.OK,
      'Campaign processed successfully',
    );
  }
 
  // email-campaign.controller.ts
 
  @Get('send-logs/:campaignId')
@Public()
async getSendLogs(@Param('campaignId', ParseIntPipe) campaignId: number) {
  if (!campaignId) {
    throw new BadRequestException('Campaign ID is required');
  }
 
  const logs = await this.campaignService.listSendLogs(campaignId);
  return this.formatSuccessResponse(
    logs,
    HttpStatus.OK,
    'Send logs fetched successfully',
  );
}
 
 
  // ✅ Dashboard stats: total templates, success and failure counts
  @Get('stats')
  @Public()
  async getStats() {
    const stats = await this.campaignService.getStats();
    return this.formatSuccessResponse(
      stats,
      HttpStatus.OK,
      'Campaign stats fetched',
    );
  }
 
  @Get('user-emails')
  @Public()
  async getUserEmails() {
    const userEmails = await this.campaignService.getAllUserEmails();
    return this.formatSuccessResponse(
      userEmails,
      HttpStatus.OK,
      'User emails fetched successfully',
    );
  }
 
  // ✅ List inbound replies (stored reply messages)
  @Get('replies')
  @Public()
  async getReplies(
    @Query('recipient') recipient?: string,
    @Query('templateName') templateName?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const filters: any = {};
    if (recipient) filters.recipient = recipient;
    if (templateName) filters.templateName = templateName;
    if (limit) filters.limit = parseInt(limit, 10);
    if (offset) filters.offset = parseInt(offset, 10);
    const rows = await this.campaignService.listReplies(filters);
    return this.formatSuccessResponse(rows, HttpStatus.OK, 'Replies fetched');
  }
 
  // ✅ Get replies for a specific sent message (by send log id)
  @Get('replies/:sendLogId')
  @Public()
  async getRepliesForSendLog(
    @Param('sendLogId', ParseIntPipe) sendLogId: number,
  ) {
    const rows = await this.campaignService.getRepliesBySendLog(sendLogId);
    const count = await this.campaignService.countRepliesForSendLog(sendLogId);
    return this.formatSuccessResponse(
      { count, rows },
      HttpStatus.OK,
      'Replies for send log fetched',
    );
  }
 
@Get('send-logs/stats/:campaignId')
@Public()
async getCampaignLogStats(@Param('campaignId', ParseIntPipe) campaignId: number) {
  if (!campaignId) {
    throw new BadRequestException('Campaign ID is required');
  }
 
  const stats = await this.campaignService.getCampaignLogStats(campaignId);
 
  return this.formatSuccessResponse(
    stats,
    HttpStatus.OK,
    'Campaign log stats fetched successfully',
  );
}
 
 
 
 
}