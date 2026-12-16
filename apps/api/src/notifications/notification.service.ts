import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface NotificationPayload {
  email: string;
  subject: string;
  shipmentId?: string;
  trackingNumber?: string;
  status?: string;
  location?: string;
  estimatedDelivery?: string;
  recipientName?: string;
  origin?: string;
  destination?: string;
  type: 'shipment_created' | 'status_update' | 'delivery_reminder' | 'delivery_confirmed' | 'alert';
}

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

@Injectable()
export class NotificationService {
  private resend: Resend;
  private fromEmail = 'notifications@globex-freight.com';
  private supportEmail = 'support@globex-freight.com';
  private logger = new Logger('NotificationService');

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    if (apiKey) {
      this.resend = new Resend(apiKey);
    }
  }

  /**
   * Create HTML template for shipment created
   */
  private createShipmentCreatedTemplate(data: NotificationPayload): EmailTemplate {
    const { trackingNumber, origin, destination, estimatedDelivery, recipientName } = data;
    return {
      subject: `📦 Shipment Created - Tracking #${trackingNumber}`,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="en">
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
              .container { background: white; border-radius: 12px; padding: 30px; max-width: 600px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #FF8C00 0%, #4A90E2 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
              .header h1 { margin: 0; font-size: 24px; }
              .section { margin: 20px 0; }
              .label { font-size: 12px; color: #666; text-transform: uppercase; font-weight: bold; margin-bottom: 5px; }
              .value { font-size: 16px; color: #333; font-weight: 500; }
              .tracking-number { background: #FF8C00; color: white; padding: 12px; border-radius: 6px; font-size: 16px; font-weight: bold; font-family: monospace; }
              .button { display: inline-block; background: #FF8C00; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 10px; }
              .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; text-align: center; }
              .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 15px 0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>📦 Shipment Created</h1>
                <p style="margin: 5px 0; opacity: 0.9;">Your shipment has been successfully registered</p>
              </div>

              <div class="section">
                <div class="label">Tracking Number</div>
                <div class="tracking-number">${trackingNumber}</div>
              </div>

              <div class="section">
                <div class="grid">
                  <div>
                    <div class="label">Origin</div>
                    <div class="value">${origin}</div>
                  </div>
                  <div>
                    <div class="label">Destination</div>
                    <div class="value">${destination}</div>
                  </div>
                </div>
              </div>

              ${recipientName ? `
                <div class="section">
                  <div class="label">Recipient</div>
                  <div class="value">${recipientName}</div>
                </div>
              ` : ''}

              ${estimatedDelivery ? `
                <div class="section">
                  <div class="label">Estimated Delivery</div>
                  <div class="value">${new Date(estimatedDelivery).toLocaleDateString()}</div>
                </div>
              ` : ''}

              <div style="text-align: center;">
                <a href="https://globex-freight.com/tracking?trackingNumber=${trackingNumber}" class="button">Track Shipment</a>
              </div>

              <div class="footer">
                <p>This is an automated notification from Globex Freight. Please do not reply to this email.</p>
                <p>For support, contact us at ${this.supportEmail}</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
Shipment Created
Tracking Number: ${trackingNumber}
Origin: ${origin}
Destination: ${destination}
${estimatedDelivery ? `Estimated Delivery: ${new Date(estimatedDelivery).toLocaleDateString()}` : ''}

Track your shipment: https://globex-freight.com/tracking?trackingNumber=${trackingNumber}
      `.trim(),
    };
  }

  /**
   * Create HTML template for status update
   */
  private createStatusUpdateTemplate(data: NotificationPayload): EmailTemplate {
    const { trackingNumber, status, location, origin, destination } = data;
    return {
      subject: `📍 Update: ${status} - ${trackingNumber}`,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="en">
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
              .container { background: white; border-radius: 12px; padding: 30px; max-width: 600px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #4A90E2 0%, #2E5AA8 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
              .header h1 { margin: 0; font-size: 24px; }
              .section { margin: 20px 0; }
              .label { font-size: 12px; color: #666; text-transform: uppercase; font-weight: bold; margin-bottom: 5px; }
              .value { font-size: 16px; color: #333; font-weight: 500; }
              .status-badge { display: inline-block; background: #4A90E2; color: white; padding: 8px 16px; border-radius: 20px; font-weight: bold; }
              .location { background: #E8F4F8; padding: 16px; border-radius: 6px; border-left: 4px solid #4A90E2; }
              .button { display: inline-block; background: #4A90E2; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 10px; }
              .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>📍 Shipment Status Update</h1>
              </div>

              <div class="section">
                <div class="label">Tracking Number</div>
                <div style="font-size: 16px; font-weight: bold; font-family: monospace; color: #4A90E2;">${trackingNumber}</div>
              </div>

              <div class="section">
                <div class="label">Current Status</div>
                <div class="status-badge">${status?.replace(/_/g, ' ')}</div>
              </div>

              ${location ? `
                <div class="location">
                  <div class="label">Current Location</div>
                  <div class="value">${location}</div>
                </div>
              ` : ''}

              <div class="section">
                <div class="label">Route</div>
                <div class="value">${origin} → ${destination}</div>
              </div>

              <div style="text-align: center;">
                <a href="https://globex-freight.com/tracking?trackingNumber=${trackingNumber}" class="button">View Full Timeline</a>
              </div>

              <div class="footer">
                <p>This is an automated notification from Globex Freight.</p>
                <p>For support, contact us at ${this.supportEmail}</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
Shipment Status Update
Tracking Number: ${trackingNumber}
Status: ${status?.replace(/_/g, ' ')}
${location ? `Location: ${location}` : ''}
Route: ${origin} → ${destination}

View full timeline: https://globex-freight.com/tracking?trackingNumber=${trackingNumber}
      `.trim(),
    };
  }

  /**
   * Create HTML template for delivery reminder
   */
  private createDeliveryReminderTemplate(data: NotificationPayload): EmailTemplate {
    const { trackingNumber, estimatedDelivery, origin, destination } = data;
    return {
      subject: `⏰ Delivery Reminder - ${trackingNumber}`,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="en">
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
              .container { background: white; border-radius: 12px; padding: 30px; max-width: 600px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #FAAB00 0%, #FF8C00 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
              .header h1 { margin: 0; font-size: 24px; }
              .section { margin: 20px 0; }
              .label { font-size: 12px; color: #666; text-transform: uppercase; font-weight: bold; margin-bottom: 5px; }
              .value { font-size: 16px; color: #333; font-weight: 500; }
              .alert-box { background: #FFF8E1; padding: 20px; border-radius: 6px; border-left: 4px solid #FAAB00; }
              .button { display: inline-block; background: #FAAB00; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 10px; }
              .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>⏰ Delivery Coming Soon</h1>
              </div>

              <div class="alert-box">
                <p style="margin: 0; font-size: 16px; color: #FF6F00; font-weight: bold;">Your shipment is arriving soon!</p>
              </div>

              <div class="section">
                <div class="label">Tracking Number</div>
                <div style="font-size: 16px; font-weight: bold; font-family: monospace; color: #FF8C00;">${trackingNumber}</div>
              </div>

              ${estimatedDelivery ? `
                <div class="section">
                  <div class="label">Estimated Delivery Date</div>
                  <div class="value">${new Date(estimatedDelivery).toLocaleDateString()}</div>
                </div>
              ` : ''}

              <div class="section">
                <div class="label">Shipment Route</div>
                <div class="value">${origin} → ${destination}</div>
              </div>

              <div style="text-align: center;">
                <a href="https://globex-freight.com/tracking?trackingNumber=${trackingNumber}" class="button">Track Now</a>
              </div>

              <div class="footer">
                <p>This is an automated notification from Globex Freight.</p>
                <p>Please ensure someone is available to receive the shipment.</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
Delivery Coming Soon
Tracking Number: ${trackingNumber}
${estimatedDelivery ? `Estimated Delivery: ${new Date(estimatedDelivery).toLocaleDateString()}` : ''}
Route: ${origin} → ${destination}

Track your shipment: https://globex-freight.com/tracking?trackingNumber=${trackingNumber}
      `.trim(),
    };
  }

  /**
   * Create HTML template for delivery confirmed
   */
  private createDeliveryConfirmedTemplate(data: NotificationPayload): EmailTemplate {
    const { trackingNumber, recipientName, origin, destination } = data;
    return {
      subject: `✅ Delivered - ${trackingNumber}`,
      html: `
        <!DOCTYPE html>
        <html dir="ltr" lang="en">
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
              .container { background: white; border-radius: 12px; padding: 30px; max-width: 600px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
              .header { background: linear-gradient(135deg, #52C41A 0%, #4CAF50 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; text-align: center; }
              .header h1 { margin: 0; font-size: 28px; }
              .header p { margin: 5px 0; opacity: 0.9; }
              .section { margin: 20px 0; }
              .label { font-size: 12px; color: #666; text-transform: uppercase; font-weight: bold; margin-bottom: 5px; }
              .value { font-size: 16px; color: #333; font-weight: 500; }
              .success-box { background: #E8F5E9; padding: 20px; border-radius: 6px; border-left: 4px solid #52C41A; text-align: center; }
              .button { display: inline-block; background: #52C41A; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin-top: 10px; }
              .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; text-align: center; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>✅ Delivered!</h1>
                <p>Your shipment has been successfully delivered</p>
              </div>

              <div class="success-box">
                <p style="margin: 0; font-size: 16px; color: #52C41A; font-weight: bold;">Thank you for choosing Globex Freight!</p>
              </div>

              <div class="section">
                <div class="label">Tracking Number</div>
                <div style="font-size: 16px; font-weight: bold; font-family: monospace; color: #52C41A;">${trackingNumber}</div>
              </div>

              ${recipientName ? `
                <div class="section">
                  <div class="label">Delivered To</div>
                  <div class="value">${recipientName}</div>
                </div>
              ` : ''}

              <div class="section">
                <div class="label">Shipment Route</div>
                <div class="value">${origin} → ${destination}</div>
              </div>

              <div style="text-align: center;">
                <a href="https://globex-freight.com/dashboard" class="button">View Invoice</a>
              </div>

              <div class="footer">
                <p>This is an automated notification from Globex Freight.</p>
                <p>For any inquiries, please contact us at ${this.supportEmail}</p>
              </div>
            </div>
          </body>
        </html>
      `,
      text: `
Shipment Delivered
Tracking Number: ${trackingNumber}
${recipientName ? `Delivered To: ${recipientName}` : ''}
Route: ${origin} → ${destination}

View your dashboard: https://globex-freight.com/dashboard

Thank you for choosing Globex Freight!
      `.trim(),
    };
  }

  /**
   * Get email template based on notification type
   */
  private getTemplate(data: NotificationPayload): EmailTemplate {
    switch (data.type) {
      case 'shipment_created':
        return this.createShipmentCreatedTemplate(data);
      case 'status_update':
        return this.createStatusUpdateTemplate(data);
      case 'delivery_reminder':
        return this.createDeliveryReminderTemplate(data);
      case 'delivery_confirmed':
        return this.createDeliveryConfirmedTemplate(data);
      default:
        return {
          subject: 'Globex Freight Notification',
          html: '<p>Notification from Globex Freight</p>',
          text: 'Notification from Globex Freight',
        };
    }
  }

  /**
   * Send notification via Resend
   */
  async sendNotification(data: NotificationPayload): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const template = this.getTemplate(data);

      const result = await this.resend.emails.send({
        from: this.fromEmail,
        to: data.email,
        subject: template.subject,
        html: template.html,
        text: template.text,
        headers: {
          'X-Tracking-Number': data.trackingNumber || '',
          'X-Shipment-ID': data.shipmentId || '',
          'X-Notification-Type': data.type,
        },
      });

      if (result.error) {
        this.logger.error('Resend error:', result.error);
        return { success: false, error: result.error.message };
      }

      this.logger.log(`✉️ Notification sent: ${data.email} (${data.type})`);

      return { success: true, messageId: result.data?.id };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error('🔴 Failed to send notification:', errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Send a generic transactional email (password reset, account notices).
   * When the Resend transport is not configured the call is skipped and a
   * failed result is returned so callers can decide whether to surface it.
   */
  async sendEmail(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }): Promise<{ success: boolean; messageId?: string; error?: string }> {
    if (!this.resend) {
      this.logger.warn(
        `✉️ Email transport not configured — skipped "${options.subject}" for ${options.to}`,
      );
      return { success: false, error: 'Email transport not configured' };
    }

    try {
      const result = await this.resend.emails.send({
        from: this.fromEmail,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.subject,
      });

      if (result.error) {
        this.logger.error('Resend error:', result.error);
        return { success: false, error: result.error.message };
      }

      this.logger.log(`✉️ Email sent: ${options.to} (${options.subject})`);
      return { success: true, messageId: result.data?.id };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error('🔴 Failed to send email:', errorMessage);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Send batch notifications
   */
  async sendBatchNotifications(
    dataList: NotificationPayload[]
  ): Promise<{ success: number; failed: number; results: any[] }> {
    const results = await Promise.all(
      dataList.map((data) => this.sendNotification(data))
    );

    return {
      success: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results,
    };
  }
}
