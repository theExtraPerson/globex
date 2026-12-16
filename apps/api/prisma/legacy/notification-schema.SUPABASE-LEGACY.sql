-- ============================================================
-- LEGACY Supabase-era notification subsystem (NOT a migration).
-- ============================================================
-- This SQL predates the Prisma schema (apps/api/prisma/schema.prisma) and
-- targets the OLD Supabase table layout: UUID ids, a `profiles` table from
-- Supabase Auth, and snake_case names. It is INCOMPATIBLE with the current
-- Prisma schema, which uses TEXT cuid ids and camelCase models:
--   - Prisma owns the schema; apply changes via `pnpm exec prisma migrate`.
--   - The Prisma models `Notification` + `NotificationPreference` cover
--     in-app notifications. Email dispatching goes through Resend
--     (notification.service.ts); the optional Supabase-side email log is
--     written by notification-database.service.ts IF that legacy table
--     exists — it fails silently otherwise.
-- Kept for reference only. Do NOT execute against the current database.
--
-- BEGIN LEGACY CONTENT (verbatim) --

-- Notifications tracking table for Supabase
-- Stores all sent notifications for audit, analytics, and retry logic

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  tracking_number VARCHAR(50) NOT NULL,
  recipient_email VARCHAR(255) NOT NULL,
  recipient_name VARCHAR(255),
  
  -- Notification details
  notification_type VARCHAR(50) NOT NULL CHECK (
    notification_type IN (
      'shipment_created',
      'status_update',
      'delivery_reminder',
      'delivery_confirmed',
      'alert'
    )
  ),
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'sent', 'failed', 'bounced', 'unsubscribed', 'spam')
  ),
  subject TEXT NOT NULL,
  
  -- Email service tracking
  resend_message_id VARCHAR(255),
  error_message TEXT,
  retry_count INT DEFAULT 0 CHECK (retry_count >= 0),
  max_retries INT DEFAULT 3,
  
  -- Event details
  previous_status VARCHAR(50),
  new_status VARCHAR(50),
  location VARCHAR(255),
  hours_until_delivery INT,
  
  -- Metadata
  sent_at TIMESTAMP WITH TIME ZONE,
  opened_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  bounced_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Indexes for performance
  CONSTRAINT valid_retry_count CHECK (retry_count <= max_retries)
);

-- Create indexes
CREATE INDEX idx_notifications_shipment_id ON notifications(shipment_id);
CREATE INDEX idx_notifications_tracking_number ON notifications(tracking_number);
CREATE INDEX idx_notifications_recipient_email ON notifications(recipient_email);
CREATE INDEX idx_notifications_type_status ON notifications(notification_type, status);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_resend_message_id ON notifications(resend_message_id);

-- Create function to auto-update 'updated_at' timestamp
CREATE OR REPLACE FUNCTION update_notifications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to auto-update timestamp
CREATE TRIGGER update_notifications_updated_at_trigger
BEFORE UPDATE ON notifications
FOR EACH ROW
EXECUTE FUNCTION update_notifications_updated_at();

-- Notification delivery attempts table (for retry logic)
CREATE TABLE IF NOT EXISTS notification_delivery_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  attempt_number INT NOT NULL,
  
  status VARCHAR(50) NOT NULL CHECK (
    status IN ('pending', 'sent', 'failed', 'bounced')
  ),
  error_code VARCHAR(50),
  error_message TEXT,
  
  resend_response JSONB,
  
  attempted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(notification_id, attempt_number)
);

CREATE INDEX idx_notification_attempts_notification_id ON notification_delivery_attempts(notification_id);
CREATE INDEX idx_notification_attempts_status ON notification_delivery_attempts(status);

-- Email engagement tracking (for analytics)
CREATE TABLE IF NOT EXISTS notification_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  event_type VARCHAR(50) NOT NULL CHECK (
    event_type IN ('opened', 'clicked', 'bounced', 'complained', 'unsubscribed')
  ),
  
  event_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  user_agent TEXT,
  ip_address INET,
  link_clicked VARCHAR(500),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notification_events_notification_id ON notification_events(notification_id);
CREATE INDEX idx_notification_events_type ON notification_events(event_type);
CREATE INDEX idx_notification_events_timestamp ON notification_events(event_timestamp DESC);

-- Notification templates (store for easy modification)
CREATE TABLE IF NOT EXISTS notification_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_type VARCHAR(50) NOT NULL UNIQUE,
  
  subject VARCHAR(255) NOT NULL,
  html_content TEXT NOT NULL,
  text_content TEXT NOT NULL,
  
  variables JSONB, -- e.g., {"trackingNumber": "string", "status": "string"}
  
  active BOOLEAN DEFAULT TRUE,
  version INT DEFAULT 1,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notification_templates_type ON notification_templates(template_type);
CREATE INDEX idx_notification_templates_active ON notification_templates(active);

-- Insert default templates
INSERT INTO notification_templates (template_type, subject, html_content, text_content, variables, active)
VALUES (
  'shipment_created',
  'Your Shipment {{trackingNumber}} Has Been Created',
  '<html><body>Your shipment {{trackingNumber}} has been created and is ready for processing.</body></html>',
  'Your shipment {{trackingNumber}} has been created and is ready for processing.',
  '{"trackingNumber": "string", "recipientName": "string", "origin": "string", "destination": "string", "estimatedDelivery": "date"}'::jsonb,
  TRUE
),
(
  'status_update',
  'Shipment {{trackingNumber}} Status: {{newStatus}}',
  '<html><body>Your shipment {{trackingNumber}} is now {{newStatus}}</body></html>',
  'Your shipment {{trackingNumber}} is now {{newStatus}}',
  '{"trackingNumber": "string", "newStatus": "string", "location": "string", "origin": "string", "destination": "string"}'::jsonb,
  TRUE
),
(
  'delivery_reminder',
  'Your Package {{trackingNumber}} Arrives in {{hoursUntilDelivery}} Hours',
  '<html><body>Your package is arriving soon!</body></html>',
  'Your package is arriving soon!',
  '{"trackingNumber": "string", "hoursUntilDelivery": "number", "estimatedDelivery": "date"}'::jsonb,
  TRUE
),
(
  'delivery_confirmed',
  'Your Shipment {{trackingNumber}} Has Been Delivered',
  '<html><body>Your shipment {{trackingNumber}} has been successfully delivered.</body></html>',
  'Your shipment {{trackingNumber}} has been successfully delivered.',
  '{"trackingNumber": "string", "recipientName": "string", "origin": "string", "destination": "string"}'::jsonb,
  TRUE
);

-- Notification statistics view
CREATE OR REPLACE VIEW notification_stats AS
SELECT 
  DATE_TRUNC('day', created_at) as date,
  notification_type,
  status,
  COUNT(*) as count,
  AVG(retry_count) as avg_retries
FROM notifications
GROUP BY DATE_TRUNC('day', created_at), notification_type, status
ORDER BY date DESC, notification_type;

-- User notification preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  shipment_created BOOLEAN DEFAULT TRUE,
  status_updates BOOLEAN DEFAULT TRUE,
  delivery_reminders BOOLEAN DEFAULT TRUE,
  delivery_confirmed BOOLEAN DEFAULT TRUE,
  
  -- Frequency preferences
  reminder_hours_before INT ARRAY DEFAULT ARRAY[24, 6, 1],
  batch_digest BOOLEAN DEFAULT FALSE,
  
  -- Communication preferences
  email_notification BOOLEAN DEFAULT TRUE,
  sms_notification BOOLEAN DEFAULT FALSE,
  in_app_notification BOOLEAN DEFAULT TRUE,
  
  -- Unsubscribe
  unsubscribed BOOLEAN DEFAULT FALSE,
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id)
);

CREATE INDEX idx_notification_preferences_user_id ON notification_preferences(user_id);

-- Trigger to update notification_preferences updated_at
CREATE TRIGGER update_notification_preferences_updated_at_trigger
BEFORE UPDATE ON notification_preferences
FOR EACH ROW
EXECUTE FUNCTION update_notifications_updated_at();

-- Notification audit log
CREATE TABLE IF NOT EXISTS notification_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  action VARCHAR(50) NOT NULL CHECK (
    action IN ('created', 'sent', 'failed', 'retried', 'opened', 'clicked', 'bounced')
  ),
  
  actor VARCHAR(255), -- 'system', 'user_id', 'resend_webhook'
  details JSONB,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notification_audit_log_notification_id ON notification_audit_log(notification_id);
CREATE INDEX idx_notification_audit_log_action ON notification_audit_log(action);
CREATE INDEX idx_notification_audit_log_created_at ON notification_audit_log(created_at DESC);

-- Summary query for dashboard
CREATE OR REPLACE VIEW daily_notification_summary AS
SELECT 
  DATE_TRUNC('day', created_at)::DATE as notification_date,
  notification_type,
  COUNT(*) as total_sent,
  COUNT(*) FILTER (WHERE status = 'sent') as successfully_sent,
  COUNT(*) FILTER (WHERE status = 'failed') as failed,
  COUNT(*) FILTER (WHERE status = 'bounced') as bounced,
  ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'sent') / COUNT(*), 2) as success_rate_percent
FROM notifications
GROUP BY DATE_TRUNC('day', created_at), notification_type
ORDER BY notification_date DESC;

-- Grant access if needed
-- GRANT ALL PRIVILEGES ON TABLE notifications TO authenticated;
-- GRANT ALL PRIVILEGES ON TABLE notification_delivery_attempts TO authenticated;
-- GRANT ALL PRIVILEGES ON TABLE notification_events TO authenticated;
-- GRANT ALL PRIVILEGES ON TABLE notification_templates TO authenticated;
-- GRANT ALL PRIVILEGES ON TABLE notification_preferences TO authenticated;
-- GRANT ALL PRIVILEGES ON TABLE notification_audit_log TO authenticated;
-- GRANT SELECT ON notification_stats TO authenticated;
-- GRANT SELECT ON daily_notification_summary TO authenticated;