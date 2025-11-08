import {
  BadRequestException,
  Body,
  ConflictException,
  Injectable,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCandidateApplicationDto } from './dto/create-candidate_application.dto';
import { UpdateCandidateApplicationDto } from './dto/update-candidate_application.dto';
import { CandidateApplication } from './entities/candidate_application.entity';
import { UpdateCandidateStatusDto } from './dto/update-candidate-status.dto';
import { EmailService } from 'email/email.service';
import { MailService } from 'common/modules/services/mail.service';
import { Requirement } from '../requirement/entities/requirement.entity';
import { format } from 'date-fns'; // Import at the top
import { Organization } from 'modules/organization/entities/organization.entity';

// import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CandidateApplicationsService {
  constructor(
    @InjectRepository(CandidateApplication)
    private candidateApplicationRepository: Repository<CandidateApplication>,
    @InjectRepository(Requirement) // Correctly inject the Requirement repository
    private requirementRepository: Repository<Requirement>,
    @InjectRepository(Organization)
    private readonly organization: Repository<Organization>,
    private readonly emailService: EmailService, // Inject EmailService
  ) {}

  async create(
    createCandidateApplicationDto: CreateCandidateApplicationDto,
  ): Promise<CandidateApplication> {
    try {
      // 1. Check if the organization exists
      const organization = await this.organization.findOne({
        where: {
          id: createCandidateApplicationDto.organizationId,
          isActive: true,
        },
      });

      if (!organization) {
        throw new NotFoundException(
          `Organization ${organization.name} not found`,
        );
      }

      // Check if the email already exists
      const existingApplication =
        await this.candidateApplicationRepository.findOne({
          where: {
            personalEmail: createCandidateApplicationDto.personalEmail,
            isActive: true,
          },
        });

      if (existingApplication) {
        // If the email already exists, throw a ConflictException
        throw new ConflictException(
          'An application with this email already exists.',
        );
      }

      // Save the DTO data, including the resume path
      const candidateApplication = this.candidateApplicationRepository.create({
        ...createCandidateApplicationDto,
        organizationId: organization,
      });

      const savedApplication =
        await this.candidateApplicationRepository.save(candidateApplication);

      // Trigger the email once the application is saved
      this.emailService.sendConformation(
        savedApplication.personalEmail,
        savedApplication.firstName,
      );

      return savedApplication;
    } catch (error) {
      // Handle other potential errors
      throw error;
    }
  }

  async update(updateCandidateApplicationDto: UpdateCandidateApplicationDto) {
    const { id, ...updateData } = updateCandidateApplicationDto;
    const candidateApplication =
      await this.candidateApplicationRepository.findOne({
        where: { id },
      });

    if (!candidateApplication) {
      throw new NotFoundException(
        `Candidate Application with ID ${id} not found`,
      );
    }

    Object.assign(candidateApplication, updateData);
    return this.candidateApplicationRepository.save(candidateApplication);
  }

  async findAll(): Promise<CandidateApplication[]> {
    return await this.candidateApplicationRepository.find();
  }

  async findOne(id: number): Promise<CandidateApplication> {
    const candidateApplication =
      await this.candidateApplicationRepository.findOne({
        where: { id },
      });

    if (!candidateApplication) {
      throw new NotFoundException(
        `Candidate Application with ID ${id} not found`,
      );
    }

    return candidateApplication;
  }

  async remove(id: number): Promise<{ message: string }> {
    const candidateApplication =
      await this.candidateApplicationRepository.findOne({
        where: { id },
      });

    if (!candidateApplication) {
      throw new NotFoundException(
        `Candidate Application with ID ${id} not found`,
      );
    }

    // Deactivate the candidate application
    candidateApplication.isActive = false;

    // Save the updated entity
    await this.candidateApplicationRepository.save(candidateApplication);

    return {
      message: `Candidate Application with ID ${id} deactivated successfully`,
    };
  }

  async findAppliedCandidate(
    orgId: number,
  ): Promise<CandidateApplication[] | string> {
    const candidates = await this.candidateApplicationRepository.find({
      where: { isActive: true, status: 'open', organizationId: { id: orgId } },
    });

    if (candidates.length > 0) {
      return candidates;
    } else {
      return 'No active applications';
    }
  }

  async findAppliedCandidateCount(orgId: number): Promise<number | string> {
    const count = await this.candidateApplicationRepository.count({
      where: { isActive: true, status: 'open', organizationId: { id: orgId } },
    });

    return count > 0 ? count : 0;
  }

  async findSelectedCandidateCount(orgId: number): Promise<number | string> {
    const count = await this.candidateApplicationRepository.count({
      where: {
        isActive: true,
        status: 'selected',
        organizationId: { id: orgId },
      },
    });

    return count > 0 ? count : 0;
  }

  async findScheduledCandidates(
    orgId: number,
  ): Promise<CandidateApplication[] | string> {
    const candidates = await this.candidateApplicationRepository.find({
      where: {
        isActive: true,
        status: 'scheduled',
        organizationId: { id: orgId },
      },
    });

    if (candidates.length > 0) {
      return candidates;
    } else {
      return 'No active applications';
    }
  }

  async findSelectedCandidates(
    orgId: number,
  ): Promise<CandidateApplication[] | string> {
    const candidates = await this.candidateApplicationRepository.find({
      where: {
        isActive: true,
        status: 'selected',
        organizationId: { id: orgId },
      },
    });

    if (candidates.length > 0) {
      return candidates;
    } else {
      return 'No selected applications';
    }
  }

  async findRejectedCandidates(
    orgId: number,
  ): Promise<CandidateApplication[] | string> {
    const candidates = await this.candidateApplicationRepository.find({
      where: {
        isActive: true,
        status: 'rejected',
        organizationId: { id: orgId },
      },
    });

    if (candidates.length > 0) {
      return candidates;
    } else {
      return 'No rejected applications';
    }
  }

  async findOfferedCandidates(
    orgId: number,
  ): Promise<CandidateApplication[] | string> {
    const candidates = await this.candidateApplicationRepository.find({
      where: {
        isActive: true,
        status: 'offered',
        organizationId: { id: orgId },
      },
    });

    if (candidates.length > 0) {
      return candidates;
    } else {
      return 'No rejected applications';
    }
  }

  async findDeclinedCandidates(
    orgId: number,
  ): Promise<CandidateApplication[] | string> {
    const candidates = await this.candidateApplicationRepository.find({
      where: {
        isActive: true,
        status: 'declined',
        organizationId: { id: orgId },
      },
    });

    if (candidates.length > 0) {
      return candidates;
    } else {
      return 'No rejected applications';
    }
  }

  async updateStatus(updateData: UpdateCandidateStatusDto) {
    const {
      id,
      status,
      interviewDate,
      comments,
      joiningDate,
      expireDate,
      ctc,
      reason,
    } = updateData;

    const candidateApplication =
      await this.candidateApplicationRepository.findOne({ where: { id } });

    if (!candidateApplication) {
      throw new NotFoundException(
        `Candidate Application with ID ${id} not found`,
      );
    }

    // Update fields if they are provided
    if (status) candidateApplication.status = status;
    if (interviewDate) candidateApplication.interviewDate = interviewDate;
    if (comments) candidateApplication.comments = comments;
    if (joiningDate) candidateApplication.joiningDate = joiningDate;
    if (expireDate) candidateApplication.expireDate = expireDate;
    if (ctc) candidateApplication.ctc = ctc;
    if (reason) candidateApplication.reason = reason;

    const updatedCandidate =
      await this.candidateApplicationRepository.save(candidateApplication);

    // Format dates for emails
    const formattedInterviewDate = updatedCandidate.interviewDate
      ? format(new Date(updatedCandidate.interviewDate), 'EEEE, dd MMMM yyyy')
      : null;

    const formattedJoiningDate = updatedCandidate.joiningDate
      ? format(new Date(updatedCandidate.joiningDate), 'EEEE, dd MMMM yyyy')
      : null;

    const formattedExpireDate = updatedCandidate.expireDate
      ? format(new Date(updatedCandidate.expireDate), 'EEEE, dd MMMM yyyy')
      : null;

    if (status === 'scheduled' && formattedInterviewDate) {
      await this.emailService.sendInterviewDate(
        updatedCandidate.personalEmail,
        updatedCandidate.firstName,
        formattedInterviewDate, // <-- formatted date
        updatedCandidate.applyingFor,
      );
    }

    if (status === 'selected') {
      await this.emailService.sendSelectedEmail(
        updatedCandidate.personalEmail,
        updatedCandidate.firstName,
        updatedCandidate.applyingFor,
      );
    }

    if (status === 'rejected') {
      await this.emailService.sendRejectionEmail(
        updatedCandidate.personalEmail,
        updatedCandidate.firstName,
        updatedCandidate.applyingFor,
      );
    }

    if (status === 'offered') {
      await this.emailService.sendOfferLetter(
        updatedCandidate.personalEmail,
        updatedCandidate.firstName,
        updatedCandidate.applyingFor,
        formattedExpireDate, // <-- formatted date
        formattedJoiningDate, // <-- formatted date
        updatedCandidate.ctc,
      );
    }

    return updatedCandidate;
  }
}
