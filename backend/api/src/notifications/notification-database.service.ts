import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * NotificationDatabaseService - Logs all notifications to Supabase
 * Enables audit trail, retry logic, and analytics
 */

interface Notification {
  id?: string;
  shipmentId: string;
  trackingNumber: string;
  recipientEmail: string;
  recipientName?: string;
  notificationType: 'shipment_created' | 'status_update' | 'delivery_reminder' | 'delivery_confirmed' | 'alert';
  subject: string;
  previousStatus?: string;
  newStatus?: string;
  location?: string;
  hoursUntilDelivery?: number;
}

interface NotificationStatus {
  status: 'pending' | 'sent' | 'failed' | 'bounced' | 'unsubscribed' | 'spam';
  resendMessageId?: string;
  errorMessage?: string;
}

class NotificationDatabaseService {
  private supabase: SupabaseClient | null = null;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey);
    } else {
      console.warn('⚠️ Supabase credentials not found. Notification logging disabled.');
    }
  }

  /**
   * Log a notification to the database
   */
  async logNotification(notification: Notification, status: NotificationStatus): Promise<string | null> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot log notification.');
      return null;
    }

    try {
      const { data, error } = await this.supabase
        .from('notifications')
        .insert([
          {
            shipment_id: notification.shipmentId,
            tracking_number: notification.trackingNumber,
            recipient_email: notification.recipientEmail,
            recipient_name: notification.recipientName,
            notification_type: notification.notificationType,
            subject: notification.subject,
            status: status.status,
            resend_message_id: status.resendMessageId,
            error_message: status.errorMessage,
            previous_status: notification.previousStatus,
            new_status: notification.newStatus,
            location: notification.location,
            hours_until_delivery: notification.hoursUntilDelivery,
            sent_at: status.status === 'sent' ? new Date().toISOString() : null,
            created_at: new Date().toISOString(),
          },
        ])
        .select('id')
        .single();

      if (error) {
        console.error('🔴 Error logging notification:', error.message);
        return null;
      }

      console.log(`✅ Notification logged: ${data?.id}`);
      return data?.id || null;
    } catch (error) {
      console.error('🔴 Failed to log notification:', error);
      return null;
    }
  }

  /**
   * Update notification status after sending
   */
  async updateNotificationStatus(
    notificationId: string,
    status: NotificationStatus
  ): Promise<boolean> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot update notification status.');
      return false;
    }

    try {
      const { error } = await this.supabase
        .from('notifications')
        .update({
          status: status.status,
          resend_message_id: status.resendMessageId,
          error_message: status.errorMessage,
          sent_at: status.status === 'sent' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', notificationId);

      if (error) {
        console.error('🔴 Error updating notification status:', error.message);
        return false;
      }

      console.log(`✅ Notification status updated: ${notificationId}`);
      return true;
    } catch (error) {
      console.error('🔴 Failed to update notification status:', error);
      return false;
    }
  }

  /**
   * Log delivery attempt (for retry tracking)
   */
  async logDeliveryAttempt(
    notificationId: string,
    attemptNumber: number,
    status: 'pending' | 'sent' | 'failed' | 'bounced',
    errorCode?: string,
    errorMessage?: string,
    resendResponse?: any
  ): Promise<boolean> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot log delivery attempt.');
      return false;
    }

    try {
      const { error } = await this.supabase
        .from('notification_delivery_attempts')
        .insert([
          {
            notification_id: notificationId,
            attempt_number: attemptNumber,
            status,
            error_code: errorCode,
            error_message: errorMessage,
            resend_response: resendResponse,
            attempted_at: new Date().toISOString(),
          },
        ]);

      if (error) {
        console.error('🔴 Error logging delivery attempt:', error.message);
        return false;
      }

      console.log(`✅ Delivery attempt logged: notification=${notificationId}, attempt=${attemptNumber}`);
      return true;
    } catch (error) {
      console.error('🔴 Failed to log delivery attempt:', error);
      return false;
    }
  }

  /**
   * Log email engagement event (opened, clicked, bounced, etc.)
   */
  async logEngagementEvent(
    notificationId: string,
    eventType: 'opened' | 'clicked' | 'bounced' | 'complained' | 'unsubscribed',
    eventTimestamp: Date,
    metadata?: {
      userAgent?: string;
      ipAddress?: string;
      linkClicked?: string;
    }
  ): Promise<boolean> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot log engagement event.');
      return false;
    }

    try {
      const { error } = await this.supabase
        .from('notification_events')
        .insert([
          {
            notification_id: notificationId,
            event_type: eventType,
            event_timestamp: eventTimestamp.toISOString(),
            user_agent: metadata?.userAgent,
            ip_address: metadata?.ipAddress,
            link_clicked: metadata?.linkClicked,
            created_at: new Date().toISOString(),
          },
        ]);

      if (error) {
        console.error('🔴 Error logging engagement event:', error.message);
        return false;
      }

      console.log(`📊 Engagement event logged: ${notificationId} - ${eventType}`);
      return true;
    } catch (error) {
      console.error('🔴 Failed to log engagement event:', error);
      return false;
    }
  }

  /**
   * Get notifications for retry (status = 'pending' and retry_count < max_retries)
   */
  async getFailedNotificationsForRetry(maxAgeHours: number = 24): Promise<any[]> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot fetch failed notifications.');
      return [];
    }

    try {
      const cutoffTime = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000).toISOString();

      const { data, error } = await this.supabase
        .from('notifications')
        .select('*')
        .eq('status', 'failed')
        .lt('retry_count', 3)
        .gt('created_at', cutoffTime);

      if (error) {
        console.error('🔴 Error fetching failed notifications:', error.message);
        return [];
      }

      console.log(`📋 Retrieved ${data?.length || 0} failed notifications for retry`);
      return data || [];
    } catch (error) {
      console.error('🔴 Failed to fetch failed notifications:', error);
      return [];
    }
  }

  /**
   * Get notification statistics for a date range
   */
  async getNotificationStats(fromDate: Date, toDate: Date) {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot fetch notification stats.');
      return null;
    }

    try {
      const { data, error } = await this.supabase
        .from('daily_notification_summary')
        .select('*')
        .gte('notification_date', fromDate.toISOString().split('T')[0])
        .lte('notification_date', toDate.toISOString().split('T')[0]);

      if (error) {
        console.error('🔴 Error fetching notification stats:', error.message);
        return null;
      }

      console.log(`📊 Retrieved notification stats for ${fromDate.toDateString()} - ${toDate.toDateString()}`);
      return data;
    } catch (error) {
      console.error('🔴 Failed to fetch notification stats:', error);
      return null;
    }
  }

  /**
   * Get notification preferences for a user
   */
  async getNotificationPreferences(userId: string) {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot fetch notification preferences.');
      return null;
    }

    try {
      const { data, error } = await this.supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        // PGRST116 = not found (expected for new users)
        console.error('🔴 Error fetching notification preferences:', error.message);
      }

      return data;
    } catch (error) {
      console.error('🔴 Failed to fetch notification preferences:', error);
      return null;
    }
  }

  /**
   * Update notification preferences for a user
   */
  async updateNotificationPreferences(userId: string, preferences: any): Promise<boolean> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot update notification preferences.');
      return false;
    }

    try {
      const { error } = await this.supabase
        .from('notification_preferences')
        .upsert(
          {
            user_id: userId,
            ...preferences,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );

      if (error) {
        console.error('🔴 Error updating notification preferences:', error.message);
        return false;
      }

      console.log(`✅ Notification preferences updated for user: ${userId}`);
      return true;
    } catch (error) {
      console.error('🔴 Failed to update notification preferences:', error);
      return false;
    }
  }

  /**
   * Log audit event
   */
  async logAuditEvent(
    notificationId: string,
    action: string,
    actor: string = 'system',
    details?: any
  ): Promise<boolean> {
    if (!this.supabase) {
      console.warn('⚠️ Supabase not initialized. Cannot log audit event.');
      return false;
    }

    try {
      const { error } = await this.supabase
        .from('notification_audit_log')
        .insert([
          {
            notification_id: notificationId,
            action,
            actor,
            details,
            created_at: new Date().toISOString(),
          },
        ]);

      if (error) {
        console.error('🔴 Error logging audit event:', error.message);
        return false;
      }

      return true;
    } catch (error) {
      console.error('🔴 Failed to log audit event:', error);
      return false;
    }
  }

  /**
   * Get Supabase client (for advanced queries)
   */
  getSupabaseClient(): SupabaseClient | null {
    return this.supabase;
  }
}

export const notificationDatabaseService = new NotificationDatabaseService();

export default NotificationDatabaseService;
