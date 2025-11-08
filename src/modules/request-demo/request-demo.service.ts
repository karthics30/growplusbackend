import { BadRequestException, Injectable } from '@nestjs/common';
import {
  CreateNewsletterDto,
  CreateRequestDemoDto,
} from './dto/create-request-demo.dto';
import { UpdateRequestDemoDto } from './dto/update-request-demo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import {
  NewsletterSubscription,
  RequestDemo,
} from './entities/request-demo.entity';
import { Repository } from 'typeorm';
import { MailService } from 'common/modules/services/mail.service';
import { EmailService } from 'email/email.service';

@Injectable()
export class RequestDemoService {
  constructor(
    @InjectRepository(RequestDemo)
    private requestDemoRepository: Repository<RequestDemo>,

    @InjectRepository(NewsletterSubscription)
    private newsletterRepository: Repository<NewsletterSubscription>,
    private readonly emailService: EmailService,
  ) {}

  // Create a new RequestDemo entry
  async create(
    createRequestDemoDto: CreateRequestDemoDto,
  ): Promise<RequestDemo> {
    const newRequest = this.requestDemoRepository.create(createRequestDemoDto);
    const savedRequest = await this.requestDemoRepository.save(newRequest);

    this.emailService.demoRequestClient(
      createRequestDemoDto.email,
      createRequestDemoDto.name,
    );
    this.emailService.notifyProductOwner(
      // 'sales@taloraa.com',
      'rajendra.prasad@talentakeaways.com',
      createRequestDemoDto.name,
      createRequestDemoDto.email,
      createRequestDemoDto.companyName,
      createRequestDemoDto.message,
      createRequestDemoDto.phoneNumber,
    );

    return savedRequest;
  }

  // Get all RequestDemo entries
  async findAll(): Promise<RequestDemo[]> {
    return await this.requestDemoRepository.find();
  }

  // 📌 Subscribe to newsletter
  async subscribeNewsletter(
    createNewsletterDto: CreateNewsletterDto,
  ): Promise<NewsletterSubscription> {
    const { email } = createNewsletterDto; // Extract email from DTO

    const existingSubscription = await this.newsletterRepository.findOne({
      where: { email },
    });

    if (existingSubscription) {
      throw new BadRequestException(
        'This email is already registered for the newsletter.',
      );
    }

    const newSubscription = this.newsletterRepository.create({ email });
    const savedSubscription =
      await this.newsletterRepository.save(newSubscription);

    // Send confirmation email
    this.emailService.sendNewsletterConfirmation(email);

    return savedSubscription;
  }

  // 📌 Get all newsletter subscribers
  async findAllNewsletterSubscribers(): Promise<NewsletterSubscription[]> {
    return await this.newsletterRepository.find();
  }
}
