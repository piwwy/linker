// Email Service using Brevo (Sendinblue) API
// You need to set VITE_BREVO_API_KEY in your .env file

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';
const BREVO_API_KEY = import.meta.env.VITE_BREVO_API_KEY || '';

interface EmailParams {
    to: string;
    toName: string;
    subject: string;
    htmlContent: string;
}

export const EmailService = {
    /**
     * Send an email using Brevo API
     */
    sendEmail: async ({ to, toName, subject, htmlContent }: EmailParams): Promise<{ success: boolean; error?: string }> => {
        if (!BREVO_API_KEY) {
            console.warn('⚠️ Brevo API key not configured. Email not sent.');
            return { success: false, error: 'Email service not configured' };
        }

        try {
            const response = await fetch(BREVO_API_URL, {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': BREVO_API_KEY,
                    'content-type': 'application/json',
                },
                body: JSON.stringify({
                    sender: {
                        name: 'LCP Alumni Portal',
                        email: 'noreply@lcpalumni.edu' // Replace with your verified sender
                    },
                    to: [{ email: to, name: toName }],
                    subject,
                    htmlContent,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to send email');
            }

            return { success: true };
        } catch (error: any) {
            console.error('Email send error:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Send account approval notification
     */
    sendApprovalEmail: async (email: string, firstName: string): Promise<{ success: boolean; error?: string }> => {
        const subject = '🎉 Your LCP Alumni Account Has Been Approved!';

        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%); padding: 40px 30px; text-align: center;">
              <img src="https://i.imgur.com/YourLogoHere.png" alt="LCP Logo" style="width: 60px; height: 60px; margin-bottom: 15px;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">Welcome to LCP Alumni!</h1>
            </td>
          </tr>
          
          <!-- Body -->
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #1e3a8a; margin: 0 0 20px 0; font-size: 22px;">
                Congratulations, ${firstName}! 🎓
              </h2>
              
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Great news! Your LCP Alumni Portal account has been <strong style="color: #059669;">verified and approved</strong> by our admin team.
              </p>
              
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px 0;">
                You now have full access to:
              </p>
              
              <ul style="color: #4b5563; font-size: 15px; line-height: 1.8; margin: 0 0 25px 0; padding-left: 20px;">
                <li>📋 Alumni Directory & Community</li>
                <li>💼 Exclusive Job Opportunities</li>
                <li>📅 Events & Reunions</li>
                <li>📰 News & Announcements</li>
                <li>🤝 Networking Features</li>
              </ul>
              
              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 10px 0 30px 0;">
                    <a href="https://main--lcp-capstone.netlify.app/login" 
                       style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 14px rgba(37, 99, 235, 0.4);">
                      Login to Your Account →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 0; border-top: 1px solid #e5e7eb; padding-top: 20px;">
                If you have any questions, feel free to reply to this email or contact the Alumni Office.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #1f2937; padding: 25px 30px; text-align: center;">
              <p style="color: #9ca3af; font-size: 13px; margin: 0 0 10px 0;">
                Linker College of the Philippines - Alumni Portal
              </p>
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © ${new Date().getFullYear()} LCP Alumni. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

        return EmailService.sendEmail({
            to: email,
            toName: firstName,
            subject,
            htmlContent,
        });
    },

    /**
     * Send account rejection notification
     */
    sendRejectionEmail: async (email: string, firstName: string): Promise<{ success: boolean; error?: string }> => {
        const subject = 'LCP Alumni Portal - Application Update';

        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
          <tr>
            <td style="background: #1e3a8a; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 22px;">LCP Alumni Portal</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="color: #374151; margin: 0 0 20px 0;">Hello ${firstName},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                We regret to inform you that your alumni account application could not be verified at this time.
              </p>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                This may be due to incomplete or incorrect information provided during registration.
              </p>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                If you believe this is an error, please contact the Alumni Office for assistance.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f3f4f6; padding: 20px 30px; text-align: center;">
              <p style="color: #6b7280; font-size: 12px; margin: 0;">
                © ${new Date().getFullYear()} LCP Alumni Portal
              </p>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

        return EmailService.sendEmail({
            to: email,
            toName: firstName,
            subject,
            htmlContent,
        });
    },
};

export default EmailService;
