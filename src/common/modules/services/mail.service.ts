import { configData } from 'config/config';
import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;
  private configData;

  constructor() {
    this.configData = configData.mail;

    // Automatically choose Gmail or custom SMTP
    if (this.configData.MAIL_HOST.toLowerCase() === 'gmail') {
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: this.configData.MAIL_USER,
          pass: this.configData.MAIL_PASS, // <-- App password from Google
        },
      });
    } else {
      this.transporter = nodemailer.createTransport({
        host: this.configData.MAIL_HOST,
        port: this.configData.MAIL_PORT || 587,
        secure: !!this.configData.IS_SECURE, // true for 465, false for others
        auth: {
          user: this.configData.MAIL_USER,
          pass: this.configData.MAIL_PASS,
        },
      });
    }
  }

  async sendMail(
    to: string,
    subject: string,
    text: string,
    html?: string,
    cc?: Array<string>,
    bcc?: Array<string>,
    attachments?: Array<any>,
  ): Promise<any> {
    const mailOptions: any = {
      from: this.configData.MAIL_FROM,
      to,
      subject,
      text,
      html,
    };

    if (cc?.length) mailOptions.cc = cc;
    if (bcc?.length) mailOptions.bcc = bcc;
    if (attachments?.length) mailOptions.attachments = attachments;

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }
}
