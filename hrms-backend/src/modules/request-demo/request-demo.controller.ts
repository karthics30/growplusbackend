import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { RequestDemoService } from './request-demo.service';
import {
  CreateNewsletterDto,
  CreateRequestDemoDto,
} from './dto/create-request-demo.dto';
import { UpdateRequestDemoDto } from './dto/update-request-demo.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RequestDemo } from './entities/request-demo.entity';
import { Public } from 'common/decorators/public.decorator';

@ApiTags('Request Demo')
@Controller('request-demo')
export class RequestDemoController {
  constructor(private readonly requestDemoService: RequestDemoService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Create a demo request' })
  @ApiResponse({
    status: 201,
    description: 'Request successfully created.',
    type: RequestDemo,
  })
  async create(@Body() createRequestDemoDto: CreateRequestDemoDto) {
    return this.requestDemoService.create(createRequestDemoDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all demo requests' })
  @ApiResponse({
    status: 200,
    description: 'List of demo requests',
    type: [RequestDemo],
  })
  async findAll() {
    return this.requestDemoService.findAll();
  }

  // 📩 Newsletter Endpoints
  @Public()
  @Post('subscribe')
  @ApiOperation({ summary: 'Subscribe to the newsletter' })
  @ApiResponse({
    status: 201,
    description: 'Successfully subscribed.',
  })
  async subscribeToNewsletter(
    @Body() createNewsletterDto: CreateNewsletterDto,
  ) {
    return this.requestDemoService.subscribeNewsletter(createNewsletterDto);
  }

  @Public()
  @Get('subscribers')
  @ApiOperation({ summary: 'Get all newsletter subscribers' })
  @ApiResponse({
    status: 200,
    description: 'List of subscribers.',
  })
  async getAllSubscribers() {
    return this.requestDemoService.findAll();
  }
}
