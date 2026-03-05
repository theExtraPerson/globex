import { Controller, Post, Get, Body, Logger } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { ShipmentEventHandler } from './shipment-event.handler';
import { NotificationDatabaseService } from './notification-database.service';

@Controller('api/notifications')
export class NotificationsController {
  private logger = new Logger('NotificationsController');

  constructor(
    private notificationService: NotificationService,
    private shipmentEventHandler: ShipmentEventHandler,
    private notificationDatabaseService: NotificationDatabaseService,
  ) { }

  /**
   * Test endpoint: Send email
   * GET /api/notifications/test/send-email
   */
  @Get('test/send-email')
  async testSendEmail() {
    try {
      this.logger.log('📨 Testing email send...');

      const result = await this.notificationService.sendNotification({
        email: process.env.TEST_EMAIL || 'test@example.com',
        subject: 'Test Email from Globex Freight',
        type: 'shipment_created',
        trackingNumber: 'GLX-TEST-' + Date.now(),
        shipmentId: 'test-shipment-' + Date.now(),
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
        recipientName: 'Test User',
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });

      if (result.success) {
        this.logger.log(`✅ Test email sent successfully: ${result.messageId}`);
        return {
          success: true,
          message: 'Test email sent successfully',
          messageId: result.messageId,
          recipientEmail: process.env.TEST_EMAIL || 'test@example.com',
          timestamp: new Date().toISOString(),
        };
      } else {
        this.logger.error(`❌ Test email failed: ${result.error}`);
        return {
          success: false,
          message: 'Test email failed',
          error: result.error,
          timestamp: new Date().toISOString(),
        };
      }
    } catch (error) {
      this.logger.error('🔴 Error testing email:', error);
      return {
        success: false,
        message: 'Failed to test email',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Test endpoint: Send shipment created notification
   * POST /api/notifications/test/shipment-created
   */
  @Post('test/shipment-created')
  async testShipmentCreated(
    @Body()
    data: {
      recipientEmail: string;
      trackingNumber: string;
      origin: string;
      destination: string;
      recipientName?: string;
    },
  ) {
    try {
      this.logger.log(
        `📦 Testing shipment created notification for: ${data.recipientEmail}`,
      );

      const result = await this.notificationService.sendNotification({
        email: data.recipientEmail,
        subject: 'Your shipment has been created',
        type: 'shipment_created',
        trackingNumber: data.trackingNumber,
        shipmentId: 'test-' + Date.now(),
        origin: data.origin,
        destination: data.destination,
        recipientName: data.recipientName || 'Valued Customer',
        estimatedDelivery: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000,
        ).toISOString(),
      });

      return {
        success: result.success,
        message: result.success
          ? 'Shipment created email sent'
          : 'Failed to send email',
        messageId: result.messageId,
        error: result.error,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('🔴 Error testing shipment created:', error);
      return {
        success: false,
        message: 'Failed to test shipment created notification',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Test endpoint: Send status update notification
   * POST /api/notifications/test/status-update
   */
  @Post('test/status-update')
  async testStatusUpdate(
    @Body()
    data: {
      recipientEmail: string;
      trackingNumber: string;
      status: string;
      location?: string;
      origin: string;
      destination: string;
    },
  ) {
    try {
      this.logger.log(
        `📍 Testing status update notification: ${data.trackingNumber} → ${data.status}`,
      );

      const result = await this.notificationService.sendNotification({
        email: data.recipientEmail,
        subject: `Shipment Update: ${data.status}`,
        type: 'status_update',
        trackingNumber: data.trackingNumber,
        shipmentId: 'test-' + Date.now(),
        status: data.status,
        location: data.location,
        origin: data.origin,
        destination: data.destination,
      });

      return {
        success: result.success,
        message: result.success
          ? 'Status update email sent'
          : 'Failed to send email',
        messageId: result.messageId,
        error: result.error,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('🔴 Error testing status update:', error);
      return {
        success: false,
        message: 'Failed to test status update notification',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get notification stats
   * GET /api/notifications/stats
   */
  @Get('stats')
  async getStats() {
    try {
      this.logger.log('📊 Fetching notification statistics...');

      const fromDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const toDate = new Date();

      const stats = await this.notificationDatabaseService.getNotificationStats(
        fromDate,
        toDate,
      );

      return {
        success: true,
        data: stats,
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('🔴 Error fetching stats:', error);
      return {
        success: false,
        message: 'Failed to fetch notification statistics',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get failed notifications for retry
   * GET /api/notifications/failed
   */
  @Get('failed')
  async getFailedNotifications() {
    try {
      this.logger.log('📋 Fetching failed notifications...');

      const failed =
        await this.notificationDatabaseService.getFailedNotificationsForRetry(
          24,
        );

      return {
        success: true,
        count: failed.length,
        data: failed,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('🔴 Error fetching failed notifications:', error);
      return {
        success: false,
        message: 'Failed to fetch failed notifications',
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Health check endpoint
   * GET /api/notifications/health
   */
  @Get('health')
  async health() {
    const resendConfigured = !!process.env.RESEND_API_KEY;
    const supabaseConfigured =
      !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        resend: {
          configured: resendConfigured,
          apiKey:
            resendConfigured ?
              process.env.RESEND_API_KEY.substring(0, 10) + '...'
              : 'not configured',
        },
        supabase: {
          configured: supabaseConfigured,
          url: supabaseConfigured
            ? new URL(process.env.SUPABASE_URL).hostname
            : 'not configured',
        },
        socketio: {
          configured: true,
          namespace: '/notifications',
        },
      },
    };
  }
}
