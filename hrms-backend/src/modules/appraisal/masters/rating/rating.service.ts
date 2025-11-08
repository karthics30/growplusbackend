import {
  BadRequestException,
  ConflictException,
  Get,
  Injectable,
  NotFoundException,
  Param,
} from '@nestjs/common';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Rating } from './entities/rating.entity';
import { ILike, Not, Repository } from 'typeorm';
import { Organization } from 'modules/organization/entities/organization.entity';
import { ApiBody } from '@nestjs/swagger';

@Injectable()
export class RatingService {
  constructor(
    @InjectRepository(Rating)
    private readonly ratingRepository: Repository<Rating>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  async create(createRatingDto: CreateRatingDto): Promise<Rating> {
    const { ratingNumber, organizationId } = createRatingDto;

    // Find the organization by ID
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });

    if (!organization) {
      throw new NotFoundException(
        `Organization with ID ${organizationId} not found`,
      );
    }

    // Check for duplicate ratingNumber (case-insensitive) within the same organization
    const existingRating = await this.ratingRepository
      .createQueryBuilder('rating')
      .where('rating.ratingNumber = :ratingNumber', {
        ratingNumber: createRatingDto.ratingNumber,
      })
      .andWhere('rating.organizationId = :orgId', { orgId: organizationId })
      .andWhere('rating.isActive = :isActive', {
        isActive: true,
      })
      .getOne();

    if (existingRating) {
      throw new BadRequestException(
        `A rating with the number "${ratingNumber}" already exists. Please try giving a different number.`,
      );
    }

    // Create and save the new rating
    const rating = this.ratingRepository.create({
      ...createRatingDto,
      organization: organization, // Full entity if ManyToOne
    });

    return await this.ratingRepository.save(rating);
  }

  async update(id: number, updateRatingDto: UpdateRatingDto): Promise<Rating> {
    const rating = await this.ratingRepository.findOne({
      where: { id, isActive: true },
      relations: ['organization'],
    });

    if (!rating) {
      throw new NotFoundException(`Rating with ID ${id} not found.`);
    }

    // Check for duplicate ratingNumber (case-insensitive) within the same organization
    const existingRating = await this.ratingRepository.findOne({
      where: {
        ratingNumber: updateRatingDto.ratingNumber,
        id: Not(id), // Uncomment this if you're updating an existing rating
        isActive: true,
        organization: { id: rating?.organization?.id },
      },
    });

    if (existingRating) {
      throw new ConflictException(
        `Rating '${updateRatingDto.ratingNumber}' already exists in this organization. Please use a different rating.`,
      );
    }

    Object.assign(rating, updateRatingDto);
    return this.ratingRepository.save(rating);
  }

  async delete(id: number): Promise<Rating> {
    const rating = await this.ratingRepository.findOne({ where: { id } });

    if (!rating) {
      throw new NotFoundException(`rating with ID ${id} not found.`);
    }

    rating.isActive = false; // Soft delete by setting isActive to false
    return this.ratingRepository.save(rating); // Save the updated goal
  }

  async getAllByOrganizationId(organizationId: number): Promise<Rating[]> {
    const ratings = await this.ratingRepository.find({
      where: {
        isActive: true,
        organization: { id: organizationId }, // Filter by organizationId
      },
    });

    // If no ratings found, return an empty array instead of throwing an error
    return ratings.length > 0 ? ratings : [];
  }

  async getById(id: number): Promise<Rating> {
    // Change return type to Rating (single object)
    const rating = await this.ratingRepository.findOne({
      where: {
        id,
        isActive: true,
      },
    });

    // Check if no data is found and throw an error
    if (!rating) {
      throw new NotFoundException(`Rating with ID ${id} not found`);
    }

    return rating;
  }
}
