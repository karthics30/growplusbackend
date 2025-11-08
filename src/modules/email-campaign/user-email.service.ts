import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEmail } from './entities/user_email.entity';
import {
  BulkUserEmailDto,
  BulkUploadResponseDto,
} from './dto/bulk-user-email.dto';
import * as XLSX from 'xlsx';

@Injectable()
export class UserEmailService {
  constructor(
    @InjectRepository(UserEmail)
    private userEmailRepository: Repository<UserEmail>,
  ) {}

 async bulkUploadUserEmails(
  file: Express.Multer.File,
): Promise<BulkUploadResponseDto> {
  if (!file) {
    throw new BadRequestException('File is required');
  }

  const response: BulkUploadResponseDto = {
    success: 0,
    failed: 0,
    errors: [],
    savedRecords: [],
    failedRows: [],
    failedCount: 0,
    totalProcessed: 0,
  };

  try {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    function formatDateString(value: any): string | null {
      if (!value) return null;
      const date = new Date(value);
      return isNaN(date.getTime()) ? null : date.toISOString().split('T')[0];
    }

    console.log('✅ Parsed Excel Data:', rawData);

    if (rawData.length === 0) {
      return {
        success: 0,
        failed: 0,
        errors: ['File cannot be empty'],
        savedRecords: [],
        failedRows: [],
        failedCount: 0,
        totalProcessed: 0,
      };
    }

    // ✅ Helper Regex Validators
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Standard email
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i; // Gmail only
    const countryCodeRegex = /^\+?[0-9]{1,4}$/; // E.g. +91, 91
    const phoneRegex = /^[0-9]{7,15}$/; // 7–15 digits only

    for (const [index, row] of rawData.entries()) {
      try {
        const normalizedRow = Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key.trim().toLowerCase(),
            value,
          ]),
        );

        const firstname = normalizedRow['firstname']
          ? normalizedRow['firstname'].toString().trim()
          : null;

        let username = normalizedRow['username']
          ? normalizedRow['username'].toString().trim()
          : null;

        if (!username && firstname) {
          username = firstname;
        }


        // ✅ Normalize country codes to always have '+'
function normalizeCountryCode(code: string | null): string | null {
  if (!code) return null;
  let normalized = code.toString().trim();

  // Remove all spaces and ensure digits only remain after '+'
  normalized = normalized.replace(/\s+/g, '').replace(/^0+/, '');

  // Add '+' prefix if missing
  if (!normalized.startsWith('+')) {
    normalized = '+' + normalized;
  }

  // Ensure valid format (e.g., +91)
  return normalized;
}


        const userEmailDto = {
          businessname: normalizedRow['businessname']?.toString().trim() || null,
          firstname,
          lastname: normalizedRow['lastname']?.toString().trim() || null,
          username,
          title: normalizedRow['title']?.toString().trim() || null,
          email: normalizedRow['email']?.toString().trim() || null,
     countrycode: normalizeCountryCode(normalizedRow['countrycode']?.toString().trim() || null),
workphone: normalizedRow['workphone']?.toString().trim() || null,
mobilecountrycode: normalizeCountryCode(normalizedRow['mobilecountrycode']?.toString().trim() || null),

          mobile: normalizedRow['mobile']?.toString().trim() || null,
          vertical: normalizedRow['vertical']?.toString().trim() || null,
          company: normalizedRow['company']?.toString().trim() || null,
          endclient: normalizedRow['endclient']?.toString().trim() || null,
          reportingmanager:
            normalizedRow['reportingmanager']?.toString().trim() || null,
          country: normalizedRow['country']?.toString().trim() || null,
          state: normalizedRow['state']?.toString().trim() || null,
          city: normalizedRow['city']?.toString().trim() || null,
          linkedin: normalizedRow['linkedin']?.toString().trim() || null,
          source: normalizedRow['source']?.toString().trim() || null,
          address: normalizedRow['address']?.toString().trim() || null,
          notes: normalizedRow['notes']?.toString().trim() || null,
          updatedby: normalizedRow['updatedby']?.toString().trim() || null,
          leadstatus: normalizedRow['leadstatus']?.toString().trim() || null,
          outreachdate: formatDateString(normalizedRow['outreachdate']),
          phonenumber:
            normalizedRow['phonenumber']?.toString().trim() ||
            normalizedRow['mobile']?.toString().trim() ||
            normalizedRow['workphone']?.toString().trim() ||
            null,
        };

        // ✅ Required Field Check
        if (!userEmailDto.firstname || !userEmailDto.email) {
          const msg = `Row ${index + 2}: Missing required fields (firstname/Email).`;
          response.failed++;
          response.errors.push(msg);
          response.failedRows.push({
            rowNumber: index + 2,
            reason: 'Missing required fields (firstname/Email)',
            data: row,
          });
          continue;
        }

        // ✅ Email Format Validation
        if (!emailRegex.test(userEmailDto.email)) {
          const msg = `Row ${index + 2}: Invalid email format (${userEmailDto.email}).`;
          response.failed++;
          response.errors.push(msg);
          response.failedRows.push({
            rowNumber: index + 2,
            reason: 'Invalid email format',
            data: row,
          });
          continue;
        }

        // ✅ Gmail restriction (optional, enable only if required)
        // if (!gmailRegex.test(userEmailDto.email)) {
        //   const msg = `Row ${index + 2}: Only Gmail addresses are allowed (${userEmailDto.email}).`;
        //   response.failed++;
        //   response.errors.push(msg);
        //   response.failedRows.push({
        //     rowNumber: index + 2,
        //     reason: 'Only Gmail addresses allowed',
        //     data: row,
        //   });
        //   continue;
        // }

        // ✅ Country Code Validation
        if (userEmailDto.countrycode && !countryCodeRegex.test(userEmailDto.countrycode)) {
          const msg = `Row ${index + 2}: Invalid country code (${userEmailDto.countrycode}).`;
          response.failed++;
          response.errors.push(msg);
          response.failedRows.push({
            rowNumber: index + 2,
            reason: 'Invalid country code format',
            data: row,
          });
          continue;
        }

        // ✅ Phone Number Validation
        const phoneToCheck =
          userEmailDto.mobile || userEmailDto.workphone || userEmailDto.phonenumber;
        if (phoneToCheck && !phoneRegex.test(phoneToCheck)) {
          const msg = `Row ${index + 2}: Invalid phone number (${phoneToCheck}).`;
          response.failed++;
          response.errors.push(msg);
          response.failedRows.push({
            rowNumber: index + 2,
            reason: 'Invalid phone number format',
            data: row,
          });
          continue;
        }

        // ✅ Duplicate Email Check
        const existingUser = await this.userEmailRepository.findOne({
          where: { email: userEmailDto.email },
        });
        if (existingUser) {
          const msg = `Row ${index + 2}: Email ${userEmailDto.email} already exists.`;
          response.failed++;
          response.errors.push(msg);
          response.failedRows.push({
            rowNumber: index + 2,
            reason: `Duplicate email: ${userEmailDto.email}`,
            data: row,
          });
          continue;
        }

        // ✅ Save Valid Record
        const newUser = this.userEmailRepository.create(userEmailDto);
        await this.userEmailRepository.save(newUser);
        response.success++;
        response.savedRecords.push(userEmailDto);
      } catch (rowError) {
        response.failed++;
        response.errors.push(`Row ${index + 2}: ${rowError}`);
        response.failedRows.push({
          rowNumber: index + 2,
          reason: rowError instanceof Error ? rowError.message : String(rowError),
          data: row,
        });
      }
    }

    console.log('✅ Bulk Upload Summary:', response);
    return {
      failedCount: response.failed,
      failedRows: response.failedRows,
      totalProcessed: rawData.length,
    };
  } catch (error) {
    console.error('❌ Bulk Upload Failed:', error);
    throw new BadRequestException('Error processing file: ' + error);
  }
}


  // ✅ Add a new user
async addUser(data: Partial<UserEmail>): Promise<UserEmail> {
  // Basic required fields
  if (!data.email || !data.firstname) {
    throw new BadRequestException('Firstname and Email are required');
  }
 
  // Set username if not provided
  if (!data.username || data.username.trim() === '') {
    data.username = data.firstname;
  }
 
  // Email uniqueness check
if (!data.email) {
  throw new BadRequestException('Email is required');
}
 
// Simple regex for email validation
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(data.email)) {
  throw new BadRequestException(`Email ${data.email} is invalid`);
}
 
// Check uniqueness in DB
const existing = await this.userEmailRepository.findOne({
  where: { email: data.email },
});
if (existing) {
  throw new BadRequestException(`Email ${data.email} already exists`);
}
 
  // Validate mobile number if provided
  if (data.mobile) {
    const mobile = data.mobile.replace(/\D/g, ''); // Remove non-digit characters
   
    if (mobile.length < 10 || mobile.length > 15) {
      throw new BadRequestException(
        `Mobile number ${data.mobile} is invalid. It must be between 10 and 15 digits.`
      );
    }
   
    // Ensure only numeric characters
    if (!/^\d+$/.test(mobile)) {
      throw new BadRequestException(
        `Mobile number ${data.mobile} is invalid. It should contain only numbers.`
      );
    }
  }
 
  // ✅ Work phone number validation (without considering country code)
  if (data.workphone) {
    const workphone = data.workphone.replace(/\D/g, ''); // Remove non-digit characters
   
    if (workphone.length < 10 || workphone.length > 15) {
      throw new BadRequestException(
        `Work phone number ${data.workphone} is invalid. It must be between 10 and 15 digits.`
      );
    }
   
    // Ensure only numeric characters
    if (!/^\d+$/.test(workphone)) {
      throw new BadRequestException(
        `Work phone number ${data.workphone} is invalid. It should contain only numbers.`
      );
    }
  }
 
  const newUser = this.userEmailRepository.create(data);
  return await this.userEmailRepository.save(newUser);
}


 async getAllUsers(): Promise<UserEmail[]> {
  return await this.userEmailRepository.find({
    where: { isactive: true },
    order: { id: 'DESC' },
  });
}


 // ✅ Update User
async updateUser(id: number, data: Partial<UserEmail>): Promise<UserEmail> {
  const user = await this.userEmailRepository.findOne({ where: { id } });
  if (!user) {
    throw new NotFoundException(`User with ID ${id} not found`);
  }
 
  // ✅ Auto-fill username if missing or empty
  if (!data.username || data.username.trim() === '') {
    data.username = data.firstname?.trim() || user.firstname;
  }
 
  // ✅ Email validation
  if (data.email) {
    // Format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new BadRequestException(`Email ${data.email} is invalid`);
    }
 
    // Prevent duplicate email
    if (data.email !== user.email) {
      const existing = await this.userEmailRepository.findOne({
        where: { email: data.email },
      });
      if (existing) {
        throw new BadRequestException(`Email ${data.email} already exists`);
      }
    }
  }
 
  // ✅ Mobile validation
   if (data.mobile) {
    const mobile = data.mobile.replace(/\D/g, ''); // Remove non-digit characters
   
    if (mobile.length < 10 || mobile.length > 15) {
      throw new BadRequestException(
        `Mobile number ${data.mobile} is invalid. It must be between 10 and 15 digits.`
      );
    }
   
    // Ensure only numeric characters
    if (!/^\d+$/.test(mobile)) {
      throw new BadRequestException(
        `Mobile number ${data.mobile} is invalid. It should contain only numbers.`
      );
    }
  }
 
  // ✅ Work phone number validation (without considering country code)
  if (data.workphone) {
    const workphone = data.workphone.replace(/\D/g, ''); // Remove non-digit characters
   
    if (workphone.length < 10 || workphone.length > 15) {
      throw new BadRequestException(
        `Work phone number ${data.workphone} is invalid. It must be between 10 and 15 digits.`
      );
    }
   
    // Ensure only numeric characters
    if (!/^\d+$/.test(workphone)) {
      throw new BadRequestException(
        `Work phone number ${data.workphone} is invalid. It should contain only numbers.`
      );
    }
  }

  // ✅ Convert empty strings to null for all fields
  Object.keys(data).forEach((key) => {
    const value = data[key as keyof UserEmail];
    if (typeof value === 'string' && value.trim() === '') {
      (data as any)[key] = null;
    }
  });
 
  // ✅ Update user
  Object.assign(user, data);
  return await this.userEmailRepository.save(user);
}



  // ✅ Delete user
  // ✅ Soft delete user (set isactive = false)
async deleteUser(id: number): Promise<{ message: string }> {
  const user = await this.userEmailRepository.findOne({ where: { id } });
  if (!user) {
    throw new NotFoundException(`User with ID ${id} not found`);
  }

  if (user.isactive === false) {
    return { message: `User with ID ${id} is already inactive` };
  }

  user.isactive = false;
  await this.userEmailRepository.save(user);

  return { message: `User with ID ${id} deactivated successfully` };
}


  async getUserById(id: number): Promise<UserEmail> {
  const user = await this.userEmailRepository.findOne({ where: { id, isactive: true } });
  if (!user) {
    throw new NotFoundException(`Active user with ID ${id} not found`);
  }
  return user;
}

}
