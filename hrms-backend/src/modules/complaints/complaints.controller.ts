import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
} from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { UpdateComplaintDto } from './dto/update-complaint.dto';
import { ApiTags } from '@nestjs/swagger';
import { Complaint } from './entities/complaint.entity';

@Controller('complaints')
@ApiTags('Complaints')
export class ComplaintsController {
  constructor(private readonly complaintService: ComplaintsService) {}

  @Post('create')
  async create(@Body() createComplaintDto: CreateComplaintDto) {
    const complaint = await this.complaintService.create(createComplaintDto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Complaint created successfully',
      data: complaint,
    };
  }

  @Post('update')
  async update(@Body() updateComplaintDto: UpdateComplaintDto) {
    const updatedComplaint =
      await this.complaintService.update(updateComplaintDto);
    return {
      statusCode: HttpStatus.OK,
      message: 'Complaint updated successfully',
      data: updatedComplaint,
    };
  }

  @Post('delete')
  async deactivateComplaint(@Body() body: { id: number }) {
    const { id } = body;
    const data = await this.complaintService.deactivateComplaint(+id); // Call the service method to deactivate
    return {
      message: `Complaint with ID ${id} deactivated successfully`,
      data,
    };
  }

  @Get()
  async findAll() {
    const complaints = await this.complaintService.findActiveComplaints();
    return complaints.length ? complaints : { message: 'No data found' };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const complaint = await this.complaintService.findOne(+id);
    return complaint
      ? complaint
      : { message: `Complaint with ID ${id} not found or is inactive` };
  }

  @Get('created-by/:email')
  async getComplaintsByCreator(
    @Param('email') email: string,
  ): Promise<Complaint[]> {
    return await this.complaintService.getComplaintsByCreatorEmail(email);
  }
}
