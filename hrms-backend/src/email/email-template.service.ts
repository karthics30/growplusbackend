import { Injectable } from '@nestjs/common';

// Company branding constants
const BRAND = {
  colors: {
    primary: '#0056b3', // Professional deep blue
    secondary: '#4a90e2', // Lighter blue for accents
    accent: '#28a745', // Success green for CTAs
    text: '#2c3e50', // Dark blue-gray for main text
    lightText: '#6c757d', // Medium gray for secondary text
    background: '#ffffff', // White background
    lightBackground: '#f8f9fa', // Light gray background
    border: 'rgba(0, 0, 0, 0.1)',
    cardBg: '#f5f7fa', // Light blue-gray for cards
    cardBorder: '#e9ecef', // Light gray for borders
  },
  fonts: {
    primary: '"Geologica", sans-serif',
  },
  logo: {
    url: 'https://i.imgur.com/Avtt4oP.png', // Using your existing logo URL
    altText: 'Taloraa',
    style: 'max-width: 180px; height: auto;', // Slightly larger logo
  },
};

// Reusable components
@Injectable()
export class EmailTemplateService {
  private emailContainer(content: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Taloraa</title>
      </head>
      <body style="
        font-family: ${BRAND.fonts.primary}; 
        line-height: 1.6; 
        color: ${BRAND.colors.text}; 
        background-color: ${BRAND.colors.lightBackground}; 
        padding: 0; 
        margin: 0;
      ">
        <!-- Preheader text for email clients -->
        <div style="display: none; max-height: 0; overflow: hidden;">
          Taloraa - Enterprise Solutions for Business Growth
        </div>
        
        <!-- Email wrapper -->
        <div style="
          max-width: 600px; 
          margin: 0 auto; 
          background: ${BRAND.colors.background};
          box-shadow: 0px 4px 15px ${BRAND.colors.border};
        ">
          <!-- Header with gradient background -->
          <div style="
            background: linear-gradient(135deg, ${BRAND.colors.primary} 0%, ${BRAND.colors.secondary} 100%);
            padding: 30px 0;
            text-align: center;
            border-top-left-radius: 6px;
            border-top-right-radius: 6px;
          ">
            <img src="${BRAND.logo.url}" alt="${BRAND.logo.altText}" style="${BRAND.logo.style}" />
          </div>
          
          <!-- Content area -->
          <div style="padding: 40px 30px;">
            ${content}
          </div>
          
          <!-- Footer -->
          <div style="
            background-color: ${BRAND.colors.lightBackground};
            padding: 30px;
            text-align: center;
            color: ${BRAND.colors.lightText};
            font-size: 14px;
            border-bottom-left-radius: 6px;
            border-bottom-right-radius: 6px;
            border-top: 1px solid ${BRAND.colors.cardBorder};
          ">
            <p style="margin-bottom: 15px;">© ${new Date().getFullYear()} Taloraa. All rights reserved.</p>
            <p style="margin-bottom: 20px;">
              <a href="https://taloraa.com/terms-and-conditions" style="color: ${BRAND.colors.secondary}; text-decoration: none; margin: 0 10px;">Privacy Policy</a> | 
              <a href="https://taloraa.com/terms-and-conditions" style="color: ${BRAND.colors.secondary}; text-decoration: none; margin: 0 10px;">Terms of Service</a>
            </p>
            ${this.socialLinks()}
          </div>
        </div>
        
        <!-- Email client support message -->
        <div style="
          max-width: 600px;
          margin: 10px auto;
          text-align: center;
          color: ${BRAND.colors.lightText};
          font-size: 12px;
        ">
        </div>
      </body>
      </html>
    `;
  }

  private primaryButton(text: string, url: string): string {
    return `
      <div style="text-align: center; margin: 30px 0;">
        <a href="${url}" style="
          background: linear-gradient(to right, ${BRAND.colors.primary}, ${BRAND.colors.secondary});
          color: white; 
          text-decoration: none; 
          padding: 14px 28px; 
          border-radius: 4px; 
          font-weight: 600;
          display: inline-block;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        ">
          ${text}
        </a>
      </div>
    `;
  }

  private secondaryButton(text: string, url: string): string {
    return `
      <div style="text-align: center; margin: 30px 0;">
        <a href="${url}" style="
          background-color: transparent; 
          color: ${BRAND.colors.primary}; 
          text-decoration: none; 
          padding: 13px 26px; 
          border-radius: 4px; 
          font-weight: 600;
          display: inline-block;
          border: 2px solid ${BRAND.colors.primary};
          letter-spacing: 0.5px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.05);
        ">
          ${text}
        </a>
      </div>
    `;
  }

  private socialLinks(): string {
    return `
      <div style="text-align: center; margin-top: 5px;">
        <a href="https://www.linkedin.com/company/taloraa/about/" style="display: inline-block; margin: 0 8px;">
          <img src="https://i.imgur.com/2ZrGe0S.png" alt="LinkedIn" style="width: 28px; height: 28px;" />
        </a>
        <a href="https://www.instagram.com/taloraahr" style="display: inline-block; margin: 0 8px;">
          <img src="https://i.imgur.com/30xQBgx.png" alt="Instagram" style="width: 28px; height: 28px;" />
        </a>
        <a href="https://www.facebook.com/profile.php?id=61576567052141" style="display: inline-block; margin: 0 8px;">
          <img src="https://i.imgur.com/IlB6942.png" alt="Facebook" style="width: 28px; height: 28px;" />
        </a>
        
      </div>
    `;
  }

  private infoCard(title: string, content: string): string {
    return `
      <div style="
        background-color: ${BRAND.colors.cardBg};
        border: 1px solid ${BRAND.colors.cardBorder};
        border-radius: 6px;
        padding: 20px;
        margin: 25px 0;
      ">
        <h3 style="
          color: ${BRAND.colors.primary};
          margin-top: 0;
          margin-bottom: 15px;
          font-size: 18px;
        ">${title}</h3>
        <div style="color: ${BRAND.colors.text}; font-size: 16px;">
          ${content}
        </div>
      </div>
    `;
  }

  generateDemoRequestClientEmail(name: string): string {
    const content = `
      <h1 style="
        color: ${BRAND.colors.primary}; 
        text-align: center; 
        margin-bottom: 30px; 
        font-size: 24px;
        font-weight: 600;
      ">Thank You for Requesting a Demo</h1>
      
      <p style="
        font-size: 16px; 
        margin-bottom: 20px; 
        color: ${BRAND.colors.text};
        line-height: 1.6;
      ">Dear <strong>${name}</strong>,</p>

      <p style="font-size: 16px; margin-bottom: 20px;">Thank you for your interest in Taloraa's enterprise solutions. We're excited to show you how our platform can transform your business operations and drive measurable results.</p>

      ${this.infoCard(
        'What Happens Next?',
        `
        <p style="margin-top: 0;">A member of our enterprise solutions team will contact you within the next 24 hours to schedule your personalized demo at a time that works best for you.</p>
        
        <p style="margin-bottom: 0;">During the demo, we'll cover:</p>
        <ul style="margin-bottom: 0; padding-left: 20px;">
          <li>Customized solutions for your specific business needs</li>
          <li>Implementation timeline and process</li>
          <li>Pricing options and ROI projections</li>
          <li>Training and support resources</li>
        </ul>
      `,
      )}

      
      <p style="font-size: 16px; margin-top: 25px;">If you have any questions before your demo, please don't hesitate to contact our support team at <a href="mailto:sales@taloraa.com" style="color: ${BRAND.colors.secondary}; text-decoration: none; font-weight: 600;">sales@taloraa.com</a>.</p>

      <p style="font-size: 16px; margin-top: 30px;">Best regards,</p>
      <p style="font-size: 16px; margin-top: 5px;"><strong>The Taloraa Team</strong></p>
    `;

    return this.emailContainer(content);
  }

  generateProductOwnerNotificationEmail(
    name: string,
    clientEmail: string,
    company: string,
    message: string,
    phoneNumber: string,
  ): string {
    const content = `
      <h1 style="
        color: ${BRAND.colors.primary}; 
        text-align: center; 
        margin-bottom: 30px; 
        font-size: 24px;
        font-weight: 600;
      ">New Enterprise Demo Request</h1>
      
      <p style="font-size: 16px; margin-bottom: 20px;">Hello Team,</p>

      <p style="font-size: 16px; margin-bottom: 25px;">A new enterprise demo request has been received. Please prioritize this inquiry and respond within 24 hours.</p>

      <div style="
        background-color: ${BRAND.colors.cardBg};
        border-left: 4px solid ${BRAND.colors.primary}; 
        padding: 20px; 
        margin-bottom: 25px;
        border-radius: 4px;
      ">
        <h3 style="margin-top: 0; color: ${BRAND.colors.primary}; font-size: 18px;">Client Details</h3>
        
        <table style="width: 100%; border-collapse: collapse; font-size: 16px;">
          <tr>
            <td style="padding: 10px 0; width: 140px; color: ${BRAND.colors.lightText};"><strong>Name:</strong></td>
            <td style="padding: 10px 0; font-weight: 500;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: ${BRAND.colors.lightText};"><strong>Email:</strong></td>
            <td style="padding: 10px 0;">
              <a href="mailto:${clientEmail}" style="
                color: ${BRAND.colors.secondary}; 
                text-decoration: none; 
                font-weight: 500;
              ">${clientEmail}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: ${BRAND.colors.lightText};"><strong>Company:</strong></td>
            <td style="padding: 10px 0; font-weight: 500;">${company}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; color: ${BRAND.colors.lightText};"><strong>Phone:</strong></td>
            <td style="padding: 10px 0;">
              <a href="tel:${phoneNumber}" style="
                color: ${BRAND.colors.secondary}; 
                text-decoration: none; 
                font-weight: 500;
              ">${phoneNumber}</a>
            </td>
          </tr>
        </table>
      </div>

      <div style="
        background-color: ${BRAND.colors.cardBg};
        border-left: 4px solid ${BRAND.colors.primary}; 
        padding: 20px; 
        margin-bottom: 25px;
        border-radius: 4px;
      ">
        <h3 style="margin-top: 0; color: ${BRAND.colors.primary}; font-size: 18px;">Client Message</h3>
        <p style="font-size: 16px; margin-bottom: 0; line-height: 1.6;">${message}</p>
      </div>

      <p style="font-size: 16px; margin-bottom: 20px;">Please update the details of your initial contact and schedule the demo in the enterprise calendar.</p>

      <div style="text-align: center; margin: 30px 0;">
        <a href="mailto:${clientEmail}" style="
          background: linear-gradient(to right, ${BRAND.colors.primary}, ${BRAND.colors.secondary});
          color: white; 
          text-decoration: none; 
          padding: 14px 28px; 
          border-radius: 4px; 
          font-weight: 600;
          display: inline-block;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
          margin-right: 10px;
        ">
          Contact Client
        </a>
        
      </div>
      
      <p style="font-size: 16px; margin-top: 30px;">Thank you,</p>
      <p style="font-size: 16px; margin-top: 5px;"><strong>Taloraa</strong></p>
    `;

    return this.emailContainer(content);
  }

  generateNewsletterConfirmationEmail(email: string): string {
    const content = `
      <h1 style="
        color: ${BRAND.colors.primary}; 
        text-align: center; 
        margin-bottom: 30px; 
        font-size: 24px;
        font-weight: 600;
      ">Welcome to Taloraa Insights</h1>
      
      <p style="font-size: 16px; margin-bottom: 20px;">Dear Customer,</p>

      <p style="font-size: 16px; margin-bottom: 20px;">Thank you for subscribing to Taloraa Insights, your source for enterprise technology trends, best practices, and exclusive content.</p>

      <div style="
        background-color: ${BRAND.colors.cardBg};
        border-radius: 6px;
        padding: 25px;
        margin: 25px 0;
      ">
        <h3 style="
          color: ${BRAND.colors.primary};
          margin-top: 0;
          margin-bottom: 15px;
          font-size: 18px;
          text-align: center;
        ">Your Subscription Benefits</h3>
        
        <div style="display: flex; flex-direction: column;">
          <div style="
            padding: 15px;
            margin-bottom: 10px;
            border-bottom: 1px solid ${BRAND.colors.cardBorder};
          ">
            <p style="
              margin: 0;
              font-weight: 600;
              color: ${BRAND.colors.primary};
            ">Monthly Industry Reports</p>
            <p style="margin: 5px 0 0 0; color: ${BRAND.colors.text};">Data-driven analysis of emerging trends</p>
          </div>
          
          <div style="
            padding: 15px;
            margin-bottom: 10px;
            border-bottom: 1px solid ${BRAND.colors.cardBorder};
          ">
            <p style="
              margin: 0;
              font-weight: 600;
              color: ${BRAND.colors.primary};
            ">Executive Briefings</p>
            <p style="margin: 5px 0 0 0; color: ${BRAND.colors.text};">Concise summaries of critical developments</p>
          </div>
          
          <div style="
            padding: 15px;
            margin-bottom: 10px;
            border-bottom: 1px solid ${BRAND.colors.cardBorder};
          ">
            <p style="
              margin: 0;
              font-weight: 600;
              color: ${BRAND.colors.primary};
            ">Exclusive Webinar Invitations</p>
            <p style="margin: 5px 0 0 0; color: ${BRAND.colors.text};">Learn from industry leaders</p>
          </div>
          
          <div style="
            padding: 15px;
          ">
            <p style="
              margin: 0;
              font-weight: 600;
              color: ${BRAND.colors.primary};
            ">Early Access</p>
            <p style="margin: 5px 0 0 0; color: ${BRAND.colors.text};">Be the first to know about new features and updates</p>
          </div>
        </div>
      </div>

      
      <p style="font-size: 16px; margin-top: 25px;">If you have specific topics you'd like us to cover or questions about our enterprise solutions, please contact our team at <a href="mailto:sales@taloraa.com" style="color: ${BRAND.colors.secondary}; text-decoration: none; font-weight: 600;">sales@taloraa.com</a>.</p>

      <p style="font-size: 16px; margin-top: 30px;">Best regards,</p>
      <p style="font-size: 16px; margin-top: 5px;"><strong>The Taloraa Team</strong></p>
      
      <p style="font-size: 14px; color: ${BRAND.colors.lightText}; margin-top: 30px; text-align: center;">
        You're receiving this email because you subscribed to Taloraa Insights with the email address ${email}.<br>
       
      </p>
    `;

    return this.emailContainer(content);
  }

  generateLicenseExpiryReminderEmail(name: string, expiryDate: Date): string {
    const content = `
      <h1 style="
        color: ${BRAND.colors.primary}; 
        text-align: center; 
        margin-bottom: 30px; 
        font-size: 24px;
        font-weight: 600;
      ">License Expiry Reminder - 5 Days Left</h1>
  
      <p style="
        font-size: 16px; 
        margin-bottom: 20px; 
        color: ${BRAND.colors.text};
        line-height: 1.6;
      ">Dear <strong>${name}</strong>,</p>
  
      <p style="font-size: 16px; margin-bottom: 20px;">
        This is a reminder that your Taloraa license will expire on <strong>${expiryDate.toDateString()}</strong>.
      </p>
  
      ${this.infoCard(
        'What You Need to Do',
        `
        <p style="margin-top: 0;">Please ensure your license is renewed before the expiration date to avoid any service interruptions.</p>
        <p style="margin-bottom: 0;">Need help with the renewal process? Our support team is here to assist you.</p>
      `,
      )}
  
      <p style="font-size: 16px; margin-top: 25px;">
        For immediate assistance, contact us at 
        <a href="mailto:support@taloraa.com" style="color: ${BRAND.colors.secondary}; text-decoration: none; font-weight: 600;">
          support@taloraa.com
        </a>.
      </p>
  
      <p style="font-size: 16px; margin-top: 30px;">Best regards,</p>
      <p style="font-size: 16px; margin-top: 5px;"><strong>The Taloraa Team</strong></p>
    `;
    return this.emailContainer(content);
  }

  generateLicenseExpiredEmail(name: string): string {
    const content = `
      <h1 style="
        color: ${BRAND.colors.primary}; 
        text-align: center; 
        margin-bottom: 30px; 
        font-size: 24px;
        font-weight: 600;
      ">Your Taloraa License Has Expired</h1>
  
      <p style="
        font-size: 16px; 
        margin-bottom: 20px; 
        color: ${BRAND.colors.text};
        line-height: 1.6;
      ">Dear <strong>${name}</strong>,</p>
  
      <p style="font-size: 16px; margin-bottom: 20px;">
        Your license for Taloraa has expired today. To continue using our services without disruption, please renew your license immediately.
      </p>
  
      ${this.infoCard(
        'Next Steps',
        `
        <p style="margin-top: 0;">Click the button below or contact our support to renew your subscription.</p>
        <p style="margin-bottom: 0;">Need help? We’re just an email away.</p>
      `,
      )}
  
      <p style="font-size: 16px; margin-top: 25px;">
        Reach us at 
        <a href="mailto:support@taloraa.com" style="color: ${BRAND.colors.secondary}; text-decoration: none; font-weight: 600;">
          support@taloraa.com
        </a>.
      </p>
  
      <p style="font-size: 16px; margin-top: 30px;">Best regards,</p>
      <p style="font-size: 16px; margin-top: 5px;"><strong>The Taloraa Team</strong></p>
    `;
    return this.emailContainer(content);
  }
}
