import { EmailTemplateService } from './email-template.service';

import { Injectable, BadRequestException } from '@nestjs/common';

import { MailService } from 'common/modules/services/mail.service';

import { format } from 'date-fns';

import * as nodemailer from 'nodemailer';



@Injectable()

export class EmailService {

  private otpStore: { [email: string]: { otp: string; expiry: number } } = {};

  constructor(

    private readonly emailTemplateService: EmailTemplateService,

    private readonly mailService: MailService,

  ) {}



  generateOtp(): string {

    return Math.floor(100000 + Math.random() * 900000).toString();

  }



  storeOtp(email: string, otp: string): void {

    const expiry = Date.now() + 1 * 60 * 1000; // OTP valid for 1 minutes

    this.otpStore[email] = { otp, expiry };

  }



  getOtp(email: string): string | null {

    const record = this.otpStore[email];

    if (record && record.expiry > Date.now()) {

      return record.otp;

    }

    return null; // Return null if OTP is expired or doesn't exist

  }



  verifyOtp(email: string, otp: string): boolean {

    const storedOtp = this.getOtp(email);

    return storedOtp === otp;

  }



  clearOtp(email: string): void {

    delete this.otpStore[email];

  }



  // async sendOtpEmail(email: string, otp: string): Promise<void> {

  //   const mailOptions = {

  //     to: email,

  //     subject: 'One-Time Password (OTP) for Password Reset', // Fixed typo from 'suject' to 'subject'

  //     text: `Your OTP is: ${otp}`,

  //   };



  //   try {

  //     await this.mailService.sendMail(

  //       mailOptions.to,

  //       mailOptions.subject,

  //       mailOptions.text,

  //     );

  //     this.mailService.sendMail;

  //   } catch (error) {

  //     throw new BadRequestException('Failed to send OTP email: ' + error);

  //   }

  // }



  async sendOtpEmail(email: string, otp: string): Promise<void> {

    const mailOptions = {

      to: email,

      subject: 'One-Time Password (OTP) for Password Reset',

      html: `Password Reset Request



We received a request to reset your password. Please use the following One-Time Password (OTP) to proceed with the reset:



${otp}



This OTP is valid for 10 minutes. If you did not request a password reset, please ignore this email.



If you have any issues, feel free to contact our support team.

             

Best regards,

The Support Team

      `,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        mailOptions.html,

      );

    } catch (error) {

      throw new BadRequestException('Failed to send OTP email: ' + error);

    }

  }



  async resendOtp(email: string): Promise<void> {

    const otp = this.generateOtp();

    this.storeOtp(email, otp);



    await this.sendOtpEmail(email, otp);

  }



  async sendPasswordEmail(

    email: string,

    password: string,

    name: string,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: 'Your New Account Details - Welcome',

      text: `Dear ${name},

   

    Happy to Welcome you!

   

    We are excited to have you on board. Below are your login credentials to access our HR management system:

   

    Email Address: ${email}

    Temporary Password: ${password}

   

    Please use the above credentials to log in and reset your password upon your first login for security purposes. If you have any questions or face any issues, feel free to reach out to the HR department.

   

    We look forward to working with you!

   

    Best regards,  

    HR Team`,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        mailOptions.text,

      );

    } catch (error) {

      throw new BadRequestException('Failed to send password email: ' + error);

    }

  }



  async sendAdminWelcomeEmail(

    email: string,

    password: string,

    name: string,

    organizationName,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: 'Welcome to Taloraa - Admin Access Details',

      text: `Dear ${name},

 

Welcome aboard as the Admin of ${organizationName?.name.toUpperCase()}!

 

We're excited to have you lead your organization's HR operations through our HR Management System.



Below are your login credentials:

 

Email Address: ${email}

Temporary Password: ${password}

 

Please log in using these credentials and change your password immediately for security reasons.

 

As an Admin, you will have full access to manage your company's employee data, leave requests, assets, and more.

 

If you encounter any issues or need assistance, feel free to contact our support team.

 

Looking forward to a successful journey together!

 

Best regards,  

Taloraa Support Team`,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        mailOptions.text,

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send admin welcome email: ' + error,

      );

    }

  }



  async sendConformation(email: string, name: string): Promise<void> {

    const mailOptions = {

      to: email,

      subject: 'Job Application Acknowledgement Email',

      html: `

        <p>Hi <strong>${name}</strong>,</p>

        <p>With this email, we would like to inform you that we appreciate your interest in our company. We have acknowledged your job application and the document of your resume that you sent along.</p>

        <p>We will contact you soon once your profile is shortlisted for the interview.</p>

        <br>

        <p>Regards,</p>

        <p>HR Team</p>

      `, // Using the 'html' field for HTML formatted email content

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send offer letter email (Invalid Email Format)',

      );

    }

  }



  async sendInterviewDate(

    email: string,

    name: string,

    date: string,

    applyingFor: string,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: `Interview Invitation for ${applyingFor}`,

      html: `

        <div style="font-family: Arial, sans-serif; line-height: 1.6;">

            <h2>Dear ${name},</h2>



            <p>We are pleased to inform you that you have been shortlisted for an interview for the position of <strong>${applyingFor}</strong>.</p>



            <h3>Interview Details:</h3>

            <ul>

                <li><strong>Date:</strong> ${date}</li>

            </ul>



            <p>Please confirm your availability for the scheduled date and time. If you have any questions or require any adjustments, do not hesitate to reach out.</p>



            <p>We look forward to speaking with you soon!</p>



            <br />

            <p>Best Regards,</p>

            <p>HR</p>

        </div>

    `,

    };

    // Call your email service to send the email

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send offer letter email: ' + error,

      );

    }

  }



  async sendSelectedEmail(

    email: string,

    name: string,

    applyingFor: string,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: `Congratulations! You've been Selected for ${applyingFor}`,

      html: `

       <div style="font-family: Arial, sans-serif; line-height: 1.6;">

            <h2>Dear ${name},</h2>



            <p>We are excited to inform you that you have been selected for the position of <strong>${applyingFor}</strong> at our company.</p>



            <p>Your skills and experience impressed our team, and we believe you will be a great addition to our organization.</p>



            <h3>Next Steps:</h3>

            <p>We will be in touch shortly with details regarding your onboarding process. Please feel free to reach out if you have any questions in the meantime.</p>



            <p>Once again, congratulations on your selection! We look forward to welcoming you aboard.</p>



            <br />

            <p>Best Regards,</p>

            <p>HR</p>

        </div>

    `,

    };

    // Call your email service to send the email

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send offer letter email: ' + error,

      );

    }

  }



  async sendRejectionEmail(

    email: string,

    name: string,

    applyingFor: string,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: `Application Update for ${applyingFor}`,

      html: `

               <div style="font-family: Arial, sans-serif; line-height: 1.6;">

            <h2>Dear ${name},</h2>



            <p>Thank you for your interest in the <strong>${applyingFor}</strong> position at our company.</p>



            <p>We appreciate the time and effort you put into your application and the opportunity to learn about your qualifications and experiences.</p>



            <p>After careful consideration, we regret to inform you that we will not be moving forward with your application at this time. This decision was a difficult one, given the number of highly qualified candidates.</p>



            <p>We encourage you to apply for future openings that match your skills and experience, as we would be happy to consider you again. Please feel free to reach out if you have any questions or need feedback regarding your application.</p>



            <br />

            <p>Thank you once again for your interest in our company.</p>

            <p>Wishing you the best in your job search and future endeavors.</p>



            <br />

            <p>Best Regards,</p>

            <p>HR</p>

        </div>

    `,

    };

    // Call your email service to send the email

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send offer letter email: ' + error,

      );

    }

  }



  async sendOfferLetter(

    email: string,

    name: string,

    applyingFor: string,

    expireDate: string,

    joiningDate: string,

    ctc: string,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: `Application Update for ${applyingFor}`,

      html: `

               <div style="font-family: Arial, sans-serif; line-height: 1.6;">

           



            <h2>Dear ${name},</h2>



            <p>We’re delighted to extend this offer of employment for the position of <strong>${applyingFor}</strong> with our organization. Please review this summary of terms and conditions for your anticipated employment with us.</p>



            <p>If you accept this offer, your start date will be <strong>${joiningDate}</strong> or another mutually agreed upon date. Please note that this offer will expire on <strong>${expireDate}</strong>.</p>



            <h3>Terms and Conditions</h3>



            <h4>Position</h4>

            <p>Your title will be <strong>${applyingFor}</strong>. While you are employed at this Company, you will not engage in any other employment, consulting or other business activity (whether full-time or part-time) that would create a conflict of interest with the Company. By signing this letter of agreement, you confirm that you have no contractual commitments or other legal obligations that would prohibit you from performing your duties for the Company.</p>



            <h4>Cash Compensation</h4>

            <p>The Company will pay you a starting salary at the rate of <strong>Rs.${ctc} per annum</strong>, payable in accordance with the Company’s standard payroll schedule. This salary will be subject to adjustment pursuant to the Company’s employee compensation policies in effect from time to time.</p>



            <h4>Bonus (or Commission) potential</h4>

            <p>In addition, you will be eligible to be considered for an incentive bonus for each fiscal year of the Company. The bonus (if any) will be awarded based on objective or subjective criteria established by the Company’s Chief Executive Officer and approved by the Company’s Board of Directors. Your target bonus will be equal to <strong>20%</strong> of your annual base salary. Any bonus for the fiscal year in which your employment begins will be prorated, based on the number of days you are employed by the Company during that fiscal year. Any bonus for a fiscal year will be paid within 2 months after the close of that fiscal year, but only if you are still employed by the Company at the time of payment. The determinations of the Company’s Board of Directors with respect to your bonus will be final and binding.</p>



            <h4>Employee Benefits</h4>

            <p>As a regular employee of the Company, you will be eligible to participate in a number of Company-sponsored benefits. In addition, you will be entitled to paid vacation in accordance with the Company’s vacation policy.</p>



            <h4>Employment Relationship</h4>

            <p>Employment with the Company is for no specific period of time. Your employment with the Company will be “at will,” meaning that either you or the Company may terminate your employment at any time and for any reason, with or without cause. Any contrary representations that may have been made to you are superseded by this letter agreement. This is the full and complete agreement between you and the Company on this term. Although your job duties, title, compensation and benefits, as well as the Company’s personnel policies and procedures, may change from time to time, the “at will” nature of your employment may only be changed in an express written agreement signed by you and a duly authorized officer of the Company (other than you).</p>



            <h4>Termination</h4>

            <p>The Company reserves the right to terminate employment of any employee for just cause at any time without notice and without payment in lieu of notice. The Company will be entitled to terminate your employment for any reason other than for just cause, upon providing to you such minimum notice as required by law.</p>



            <h4>Proprietary Information and Inventions Agreement</h4>

            <p>Like all Company employees, you will be required, as a condition of your employment with the Company, to sign the Company’s standard Proprietary Information and Inventions Agreement.</p>



            <h4>Privacy</h4>

            <p>You are required to observe and uphold all of the Company’s privacy policies and procedures as implemented or varied from time to time. Collection, storage, access to and dissemination of employee personal information will be in accordance with privacy legislation.</p>



            <p>You may indicate your agreement with these terms and accept this offer by signing and dating this agreement on or before <strong>${expireDate}</strong>. Upon your acceptance of this employment offer, the Company will provide you with the necessary paperwork and instructions.</p>



            <p>Sincerely,<br />HR Team</p>



            <p>Signatures:</p>

            <p>_________________________________<br />Company Representative (Sign)</p>

            <p>_________________________________<br />Company Representative (Print)</p>

            <p>_________________________________<br />Date</p>

            <p>_________________________________<br />Applicant (Sign)</p>

            <p>_________________________________<br />Applicant (Print)</p>

            <p>_________________________________<br />Date</p>

        </div>

    `,

    };

    // Call your email service to send the email

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send offer letter email: ' + error,

      );

    }

  }



  async sendHalfDayLeaveRequestConfirmation(

    employeeEmail: string,

    employeeName: string,

    date: Date,

    fnan: string,

  ): Promise<void> {

    const formatDate = (date: Date): string => {

      return date.toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedDate = formatDate(date);

    const mailOptions = {

      to: employeeEmail,

      subject: 'Half-Day Leave Request Confirmation',



      html: `

        <!DOCTYPE html>

        <html lang="en">

        <head>

            <meta charset="UTF-8">

            <meta name="viewport" content="width=device-width, initial-scale=1.0">

            <style>

                body {

                    font-family: Arial, sans-serif;

                    background-color: #f8f8f8;

                    color: #333;

                    margin: 0;

                    padding: 20px;

                }

                .container {

                    max-width: 600px;

                    margin: auto;

                    background: #ffffff;

                    border-radius: 8px;

                    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);

                    padding: 20px;

                }

                h2 {

                    color: rgb(36, 186, 224);

                    color: rgb(36, 186, 224);

                }

                p {

                    line-height: 1.5;

                }

                .leave-details {

                    margin: 20px 0;

                    padding: 10px;

                    background-color: #f1f1f1;

                    border-left: 5px solid rgb(36, 186, 224);

                    border-left: 5px solid rgb(36, 186, 224);

                }

                .footer {

                    margin-top: 20px;

                    font-size: 0.9em;

                    color: #777;

                }

            </style>

        </head>

        <body>

            <div class="container">

                <h2>Dear ${employeeName},</h2>

                <p>Your half-day leave request has been successfully submitted.</p>

                <div class="leave-details">

                    <h3>Leave Details:</h3>

                    <p><strong>Date:</strong>  ${formattedDate}</p>

                    <p><strong>Type:</strong> Half-Day Leave</p>

                    <p><strong>FN / AN:</strong> ${fnan}</p>

                </div>

                <p>Thank you!</p>

                <div class="footer">

                    <p>Best Regards,</p>

                    <p>Your HR Team</p>

                </div>

            </div>

        </body>

        </html>

      `,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send half-day leave confirmation email: ' + error,

      );

    }

  }



  async sendLeaveRequestConfirmation(

    employeeEmail: string,

    employeeName: string,

    startDate: Date,

    endDate: Date,

    appliedLeaveCount: number,

  ): Promise<void> {

    const formatDate = (dateString: Date): string => {

      return new Date(dateString).toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedStartDate = formatDate(startDate);

    const formattedEndDate = formatDate(endDate);



    const mailOptions = {

      to: employeeEmail,

      subject: 'Leave Request Confirmation',



      html: `

            <!DOCTYPE html>

      <html lang="en">

      <head>

          <meta charset="UTF-8">

          <meta name="viewport" content="width=device-width, initial-scale=1.0">

          <style>

              body {

                  font-family: Arial, sans-serif;

                  background-color: #f8f8f8;

                  color: #333;

                  margin: 0;

                  padding: 20px;

              }

              .container {

                  max-width: 600px;

                  margin: auto;

                  background: #ffffff;

                  border-radius: 8px;

                  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);

                  padding: 20px;

              }

              h2 {

                  color: rgb(36, 186, 224); /* Primary color */

                  color: rgb(36, 186, 224); /* Primary color */

              }

              p {

                  line-height: 1.5;

              }

              .leave-details {

                  margin: 20px 0;

                  padding: 10px;

                  background-color: #f1f1f1;

                  border-left: 5px solid rgb(36, 186, 224); /* Primary color */

                  border-left: 5px solid rgb(36, 186, 224); /* Primary color */

              }

              .footer {

                  margin-top: 20px;

                  font-size: 0.9em;

                  color: #777;

              }

          </style>

      </head>

      <body>

          <div class="container">

              <h2>Dear ${employeeName},</h2>

              <p>Your leave request has been successfully submitted.</p>

              <div class="leave-details">

                  <h3>Leave Details:</h3>

                  <p><strong>Start Date:</strong> ${formattedStartDate}</p>

                  <p><strong>End Date:</strong> ${formattedEndDate}</p>

                  <p><strong>Number of Days:</strong> ${appliedLeaveCount}</p>

              </div>

              <p>Thank you!</p>

              <div class="footer">

                  <p>Best Regards,</p>

                  <p>Your HR Team</p>

              </div>

          </div>

      </body>

      </html>

    `,

    };

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

       

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send offer letter email: ' + error,

      );

    }

  }



  async sendLeaveRequestApproval(

    managerEmail: string,

    employeeName: string,

    startDate: Date,

    endDate: Date,

    appliedLeaveCount: number,

    leaveRequestId: number, // Pass the leave request ID

  ): Promise<void> {

    const formatDate = (dateString: Date): string => {

      return new Date(dateString).toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedStartDate = formatDate(startDate);

    const formattedEndDate = formatDate(endDate);



    const approvalUrl = `http://localhost:3000/api/leave-request/email/update?id=${leaveRequestId}&status=approved`;

    const rejectionUrl = `http://localhost:3000/api/leave-request/email/update?id=${leaveRequestId}&status=rejected`;



    const mailOptions = {

      to: managerEmail,

      subject: 'Leave Request Approval Notification',

      html: `

  <html>

    <head>

      <style>

        body {

          font-family: Arial, sans-serif;

          background-color: #f4f4f4;

          margin: 0;

          padding: 20px;

        }

        .container {

          background-color: #ffffff;

          border-radius: 8px;

          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);

          padding: 20px;

          max-width: 600px;

          margin: auto;

        }

        h3 {

          color: #333333;

        }

        p {

          color: #555555;

        }

        ul {

          padding: 0;

        }

        li {

          margin: 8px 0;

        }

        .footer {

          margin-top: 20px;

          font-size: 12px;

          color: #777777;

        }

        .button {

          display: inline-block;

          padding: 10px 20px;

          margin: 10px 5px;

          color: #ffffff;

          text-decoration: none;

          border-radius: 4px;

          font-size: 14px;

        }

        .approve-button {

          background-color: #28a745;

        }

        .reject-button {

          background-color: rgb(36, 186, 224);

          background-color: rgb(36, 186, 224);

        }

      </style>

    </head>

    <body>

      <div class="container">

        <p>Dear Manager,</p>

        <p>Your approval for the leave request has been successfully processed.</p>

       

        <h3>Leave Request Details:

        </h3>

        <ul>

          <li><strong>Employee Name:</strong> ${employeeName}</li>

          <li><strong>Start Date:</strong> ${formattedStartDate}</li>

          <li><strong>End Date:</strong> ${formattedEndDate}</li>

          <li><strong>Number of Days:</strong> ${appliedLeaveCount}</li>

        </ul>

 

        <p>Please review and take action on this request

        </p>

       

       

        <p class="footer">Best Regards,<br>Your HR Team</p>

      </div>

    </body>

  </html>

      `,

    };



    // <a href="${approvalUrl}" class="button approve-button">Approve</a>

    // <a href="${rejectionUrl}" class="button reject-button">Reject</a>



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send leave request approval email: ' + error,

      );

    }

  }



  async sendHalfDayLeaveRequestApproval(

    managerEmail: string,

    employeeName: string,

    date: Date,

    leaveRequestId: number, // Pass the leave request ID

    fnan: string,

  ): Promise<void> {

    const formatDate = (date: Date): string => {

      return date.toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedDate = formatDate(date);

    const approvalUrl = `http://localhost:3000/api/leave-request/email/update?id=${leaveRequestId}&status=approved`;

    const rejectionUrl = `http://localhost:3000/api/leave-request/email/update?id=${leaveRequestId}&status=rejected`;



    const mailOptions = {

      to: managerEmail,

      subject: 'Half-Day Leave Request Approval Notification',

      html: `

        <html>

          <head>

            <style>

              body {

                font-family: Arial, sans-serif;

                background-color: #f4f4f4;

                margin: 0;

                padding: 20px;

              }

              .container {

                background-color: #ffffff;

                border-radius: 8px;

                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);

                padding: 20px;

                max-width: 600px;

                margin: auto;

              }

              h3 {

                color: #333333;

              }

              p {

                color: #555555;

              }

              ul {

                padding: 0;

              }

              li {

                margin: 8px 0;

              }

              .footer {

                margin-top: 20px;

                font-size: 12px;

                color: #777777;

              }

              .button {

                display: inline-block;

                padding: 10px 20px;

                margin: 10px 5px;

                color: #ffffff;

                text-decoration: none;

                border-radius: 4px;

                font-size: 14px;

              }

              .approve-button {

                background-color: #28a745;

              }

              .reject-button {

                background-color: rgb(36, 186, 224);

                background-color: rgb(36, 186, 224);

              }

            </style>

          </head>

          <body>

            <div class="container">

              <p>Dear Manager,</p>

              <p>Your approval for the half-day leave request has been successfully processed.</p>

             

              <h3>Leave Request Details:</h3>

              <ul>

                <li><strong>Employee Name:</strong> ${employeeName}</li>

                <li><strong>Date:</strong> ${formattedDate}</li>

                <li><strong>Type:</strong> Half-Day Leave</li>

                <li><strong>FN / AN:</strong> ${fnan}</li>

              </ul>

       

              <p>Please review and take action on this request</p>

             

             

              <p class="footer">Best Regards,<br>Your HR Team</p>

            </div>

          </body>

        </html>

      `,

    };

    // <a href="${approvalUrl}" class="button approve-button">Approve</a>

    // <a href="${rejectionUrl}" class="button reject-button">Reject</a>

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send half-day leave approval email: ' + error,

      );

    }

  }



  async sendLeaveApprovalEmail(

    email: string,

    name: string,

    status: string,

    startDate: string, // Assuming date in string format

    endDate: string,

  ): Promise<void> {

    const formatDate = (dateString: string): string => {

      return new Date(dateString).toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedStartDate = formatDate(startDate);

    const formattedEndDate = formatDate(endDate);



    const mailOptions = {

      to: email,

      subject: `Your Leave Request Has Been ${status}`,

      html: `

        <div style="font-family: Arial, sans-serif; line-height: 1.6;">

          <h2>Dear ${name},</h2>

 

          <p>We are pleased to inform you that your leave request has been <strong>${status}</strong>.</p>

 

          <p>Leave Details:</p>

          <ul>

            <li><strong>Start Date:</strong> ${formattedStartDate}</li>  

            <li><strong>End Date:</strong> ${formattedEndDate}</li>

          </ul>

 

          <p>We hope you have a restful break. If you have any further questions, feel free to reach out to the HR department.</p>

 

          <br />

          <p>Best Regards,</p>

          <p>Your HR Team</p>

        </div>

      `,

    };

    // Call your email service to send the email

    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html, // Sending the HTML content explicitly

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send leave approval email: ' + error,

      );

    }

  }



  async sendLeaveRejectionEmail(

    email: string,

    name: string,

    status: string,

    startDate: string,

    endDate: string,

  ): Promise<void> {

    const formatDate = (dateString: string): string => {

      return new Date(dateString).toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedStartDate = formatDate(startDate);

    const formattedEndDate = formatDate(endDate);



    const mailOptions = {

      to: email,

      subject: `Your Leave Request Has Been ${status}`,

      html: `

        <div style="font-family: Arial, sans-serif; line-height: 1.6;">

          <h2>Dear ${name},</h2>

 

          <p>We regret to inform you that your leave request has been <strong>${status}</strong>.</p>

 

          <p><strong>Leave Details:</strong></p>

          <ul>

            <li><strong>Start Date:</strong> ${formattedStartDate}</li>

            <li><strong>End Date:</strong> ${formattedEndDate}</li>

          </ul>

 

          <p>If you have any questions or would like to discuss this further, please feel free to reach out to the HR department.</p>

 

          <br />

          <p>Best Regards,</p>

          <p>Your HR Team</p>

        </div>

      `,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html,

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send leave rejection email: ' + error,

      );

    }

  }



  async sendHalfDayLeaveApprovalEmail(

    email: string,

    name: string,

    status: string,

    date: Date, // Assuming date in string format for a half-day leave

    fnan: string,

  ): Promise<void> {

    const mailOptions = {

      to: email,

      subject: `Your Half-Day Leave Request Has Been ${status}`,

      html: `

        <div style="font-family: Arial, sans-serif; line-height: 1.6;">

          <h2>Dear ${name},</h2>

 

          <p>We are pleased to inform you that your half-day leave request has been <strong>${status}</strong>.</p>

 

          <p><strong>Leave Date:</strong> ${date.toISOString().split('T')[0]}</p>

          <p><strong>FN / AN:</strong> ${fnan}</p>

 

          <p>We hope you find this time helpful. If you have any further questions, feel free to reach out to the HR department.</p>

 

          <br />

          <p>Best Regards,</p>

          <p>Your HR Team</p>

        </div>

      `,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html,

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send half-day leave approval email: ' + error,

      );

    }

  }



  async sendHalfDayLeaveRejectionEmail(

    email: string,

    name: string,

    status: string,

    date: Date, // Assuming date in string format for a half-day leave

    fnan: string,

  ): Promise<void> {

    const formatDate = (date: Date): string => {

      return date.toLocaleDateString('en-US', {

        weekday: 'short',

        day: '2-digit',

        month: 'short',

        year: 'numeric',

      });

    };



    const formattedDate = formatDate(date);



    const mailOptions = {

      to: email,

      subject: `Your Half-Day Leave Request Has Been ${status}`,

      html: `

        <div style="font-family: Arial, sans-serif; line-height: 1.6;">

          <h2>Dear ${name},</h2>

 

          <p>We regret to inform you that your half-day leave request has been <strong>${status}</strong>.</p>

 

          <p><strong>Leave Date:</strong> ${formattedDate}</p>

          <p><strong>FN / AN:</strong> ${fnan}</p>





          <p>If you have any questions or would like to discuss this further, please feel free to reach out to the HR department.</p>

 

          <br />

          <p>Best Regards,</p>

          <p>Your HR Team</p>

        </div>

      `,

    };



    try {

      await this.mailService.sendMail(

        mailOptions.to,

        mailOptions.subject,

        '', // Passing empty string for 'text'

        mailOptions.html,

      );

    } catch (error) {

      throw new BadRequestException(

        'Failed to send half-day leave rejection email: ' + error,

      );

    }

  }



  async demoRequestClient(email: string, name: string): Promise<void> {

    const htmlContent =

      this.emailTemplateService.generateDemoRequestClientEmail(name);



    try {

      await this.mailService.sendMail(

        email,

        'Thank You for Requesting a Demo with Taloraa',

        '', // Passing empty string for 'text'

        htmlContent,

      );

    } catch (error) {

      throw new Error(

        `Failed to send demo request confirmation email: ${error}`,

      );

    }

  }



  async notifyProductOwner(

    email: string,

    name: string,

    clientEmail: string,

    company: string,

    message: string,

    phoneNumber: string,

  ): Promise<void> {

    const htmlContent =

      this.emailTemplateService.generateProductOwnerNotificationEmail(

        name,

        clientEmail,

        company,

        message,

        phoneNumber,

      );



    try {

      await this.mailService.sendMail(

        email,

        'New Enterprise Demo Request',

        '', // Passing empty string for 'text'

        htmlContent,

      );

    } catch (error) {

      throw new Error(

        `Failed to send demo request notification email: ${error}`,

      );

    }

  }



  async sendNewsletterConfirmation(email: string): Promise<void> {

    const htmlContent =

      this.emailTemplateService.generateNewsletterConfirmationEmail(email);



    try {

      await this.mailService.sendMail(

        email,

        'Welcome to Taloraa Insights',

        '', // Passing empty string for 'text'

        htmlContent,

      );

    } catch (error) {

      throw new Error(`Failed to send newsletter confirmation email: ${error}`);

    }

  }



  //License Expire emails

  async sendLicenseExpireEmail(email: string, name: string): Promise<void> {

    const htmlContent =

      this.emailTemplateService.generateLicenseExpiredEmail(name);



    try {

      await this.mailService.sendMail(

        email,

        'Your Taloraa License Has Expired',

        '', // Passing empty string for 'text'

        htmlContent,

      );

    } catch (error) {

      throw new Error(

        `Failed to send demo request confirmation email: ${error}`,

      );

    }

  }



  async sendLicenseExpireReminderEmail(

    email: string,

    name: string,

    expiryDate: Date,

  ): Promise<void> {

    const htmlContent =

      this.emailTemplateService.generateLicenseExpiryReminderEmail(

        name,

        expiryDate,

      );



    try {

      await this.mailService.sendMail(

        email,

        'Your Taloraa License Has Expired',

        '', // Passing empty string for 'text'

        htmlContent,

      );

    } catch (error) {

      throw new Error(

        `Failed to send demo request confirmation email: ${error}`,

      );

    }

  }

}