import React, { useState, useEffect } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Select,
  SelectItem,
  Alert,
  Spinner,
  Divider,
} from '@heroui/react';
import { notificationApiService } from '../services/notificationApiService';
import { useNotificationContext } from '../contexts/NotificationContext';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

export const NotificationTestPage: React.FC = () => {
  const { addNotification, showModal } = useNotificationContext();
  const [loading, setLoading] = useState(false);
  const [selectedTest, setSelectedTest] = useState('send-email');
  const [testEmail, setTestEmail] = useState('test@example.com');
  const [testStatus, setTestStatus] = useState('DISPATCHED');
  const [testTrackingNumber, setTestTrackingNumber] = useState('GLX-TEST-001');
  const [stats, setStats] = useState<any>(null);
  const [failedCount, setFailedCount] = useState(0);
  const [healthStatus, setHealthStatus] = useState<any>(null);

  // Load health status on mount
  useEffect(() => {
    const loadHealthStatus = async () => {
      try {
        const health = await notificationApiService.healthCheck();
        setHealthStatus(health);
      } catch (error) {
        console.error('Error loading health status:', error);
      }
    };

    loadHealthStatus();
  }, []);

  const handleTestSendEmail = async () => {
    setLoading(true);
    try {
      const result = await notificationApiService.testSendEmail();

      if (result.success) {
        addNotification(
          `Test email sent to ${result.recipientEmail}`,
          'success',
          {
            title: '✅ Email Sent Successfully',
            duration: 5000,
          }
        );

        showModal(
          '✅ Email Sent Successfully',
          `A test email has been sent to ${result.recipientEmail}. Check your inbox!`,
          'success',
          {
            messageId: result.messageId,
          }
        );
      } else {
        addNotification(result.error || 'Failed to send email', 'error', {
          title: '❌ Error Sending Email',
        });
      }
    } catch (error: any) {
      addNotification(
        error.message || 'Failed to test email sending',
        'error',
        {
          title: '❌ Test Failed',
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestShipmentCreated = async () => {
    setLoading(true);
    try {
      const result = await notificationApiService.testShipmentCreated({
        recipientEmail: testEmail,
        trackingNumber: testTrackingNumber,
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
        recipientName: 'Test User',
      });

      if (result.success) {
        addNotification(
          `Shipment created email sent to ${testEmail}`,
          'success',
          {
            title: '✅ Notification Sent',
            trackingNumber: testTrackingNumber,
            duration: 5000,
          }
        );

        showModal(
          '✅ Shipment Created Notification',
          'The shipment created email has been sent successfully',
          'success',
          {
            trackingNumber: testTrackingNumber,
            origin: 'New York, NY',
            destination: 'Los Angeles, CA',
          }
        );
      } else {
        addNotification(result.error || 'Failed to send notification', 'error');
      }
    } catch (error: any) {
      addNotification(error.message || 'Test failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTestStatusUpdate = async () => {
    setLoading(true);
    try {
      const result = await notificationApiService.testStatusUpdate({
        recipientEmail: testEmail,
        trackingNumber: testTrackingNumber,
        status: testStatus,
        location: 'NYC Distribution Center',
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
      });

      if (result.success) {
        addNotification(
          `Status update email sent: ${testStatus}`,
          'success',
          {
            title: '✅ Status Update Sent',
            trackingNumber: testTrackingNumber,
            duration: 5000,
          }
        );

        showModal(
          '✅ Status Update Notification',
          `Shipment status updated to ${testStatus.replace(/_/g, ' ')}`,
          'success',
          {
            trackingNumber: testTrackingNumber,
            status: testStatus,
            location: 'NYC Distribution Center',
          }
        );
      } else {
        addNotification(result.error || 'Failed to send notification', 'error');
      }
    } catch (error: any) {
      addNotification(error.message || 'Test failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadStats = async () => {
    setLoading(true);
    try {
      const response = await notificationApiService.getNotificationStats();
      setStats(response.data);
      addNotification('Stats loaded successfully', 'success');
    } catch (error: any) {
      addNotification(error.message || 'Failed to load stats', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadFailedNotifications = async () => {
    setLoading(true);
    try {
      const response = await notificationApiService.getFailedNotifications();
      setFailedCount(response.count);
      addNotification(
        `Found ${response.count} failed notifications`,
        'info',
        {
          duration: 5000,
        }
      );
    } catch (error: any) {
      addNotification(error.message || 'Failed to load failed notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            📨 Notification Testing Center
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Test the email notification system and verify all integration points
          </p>
        </div>

        {/* Health Status */}
        {healthStatus && (
          <Card className="mb-6 bg-white dark:bg-gray-800">
            <CardHeader className="flex gap-3 bg-blue-50 dark:bg-blue-900/20">
              <Loader className="w-5 h-5 text-blue-500" />
              <p className="font-semibold text-blue-900 dark:text-blue-100">
                Service Health Status
              </p>
            </CardHeader>
            <CardBody className="gap-4 p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                    Resend
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {healthStatus.services?.resend?.configured
                      ? '✅ Configured'
                      : '❌ Not Configured'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {healthStatus.services?.resend?.apiKey}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                    Supabase
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {healthStatus.services?.supabase?.configured
                      ? '✅ Configured'
                      : '❌ Not Configured'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {healthStatus.services?.supabase?.url}
                  </p>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                    Socket.io
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    ✅ Ready
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {healthStatus.services?.socketio?.namespace}
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Basic Email Test */}
        <Card className="mb-6 bg-white dark:bg-gray-800">
          <CardHeader className="flex gap-3 bg-green-50 dark:bg-green-900/20">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <p className="font-semibold text-green-900 dark:text-green-100">
              Basic Email Test
            </p>
          </CardHeader>
          <CardBody className="p-6 gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Send a simple test email to verify the Resend service is working
            </p>
            <Button
              fullWidth
              color="success"
              onClick={handleTestSendEmail}
              disabled={loading}
              className="text-white"
            >
              {loading ? (
                <>
                  <Spinner size="sm" color="current" /> Testing...
                </>
              ) : (
                '📧 Test Send Email'
              )}
            </Button>
          </CardBody>
        </Card>

        {/* Advanced Tests */}
        <Card className="mb-6 bg-white dark:bg-gray-800">
          <CardHeader className="flex gap-3 bg-purple-50 dark:bg-purple-900/20">
            <AlertCircle className="w-5 h-5 text-purple-500" />
            <p className="font-semibold text-purple-900 dark:text-purple-100">
              Advanced Notification Tests
            </p>
          </CardHeader>
          <CardBody className="p-6 gap-6">
            {/* Input Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Recipient Email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@example.com"
                type="email"
              />
              <Input
                label="Tracking Number"
                value={testTrackingNumber}
                onChange={(e) => setTestTrackingNumber(e.target.value)}
                placeholder="GLX-XXX-XXX"
              />
            </div>

            <Divider />

            {/* Shipment Created Test */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                📦 Shipment Created Notification
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Send a shipment created confirmation email
              </p>
              <Button
                fullWidth
                color="primary"
                onClick={handleTestShipmentCreated}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner size="sm" color="current" /> Sending...
                  </>
                ) : (
                  '🚀 Test Shipment Created'
                )}
              </Button>
            </div>

            <Divider />

            {/* Status Update Test */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                📍 Status Update Notification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <Select
                  label="Shipment Status"
                  value={testStatus}
                  onChange={(e) => setTestStatus(e.target.value)}
                  className="flex-1"
                >
                  <SelectItem key="DISPATCHED" value="DISPATCHED">
                    DISPATCHED
                  </SelectItem>
                  <SelectItem key="IN_TRANSIT" value="IN_TRANSIT">
                    IN_TRANSIT
                  </SelectItem>
                  <SelectItem key="OUT_FOR_DELIVERY" value="OUT_FOR_DELIVERY">
                    OUT_FOR_DELIVERY
                  </SelectItem>
                  <SelectItem key="DELIVERED" value="DELIVERED">
                    DELIVERED
                  </SelectItem>
                  <SelectItem key="CUSTOMS_CLEARED" value="CUSTOMS_CLEARED">
                    CUSTOMS_CLEARED
                  </SelectItem>
                </Select>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Send a status update email notification
              </p>
              <Button
                fullWidth
                color="primary"
                onClick={handleTestStatusUpdate}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner size="sm" color="current" /> Sending...
                  </>
                ) : (
                  '📤 Test Status Update'
                )}
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Statistics */}
        <Card className="mb-6 bg-white dark:bg-gray-800">
          <CardHeader className="flex gap-3 bg-blue-50 dark:bg-blue-900/20">
            <Loader className="w-5 h-5 text-blue-500" />
            <p className="font-semibold text-blue-900 dark:text-blue-100">
              Notification Statistics
            </p>
          </CardHeader>
          <CardBody className="p-6 gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <Button
                fullWidth
                variant="bordered"
                onClick={handleLoadStats}
                disabled={loading}
              >
                📊 Load Statistics
              </Button>
              <Button
                fullWidth
                variant="bordered"
                onClick={handleLoadFailedNotifications}
                disabled={loading}
              >
                ⚠️ Load Failed ({failedCount})
              </Button>
            </div>

            {stats && (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg max-h-96 overflow-y-auto">
                <pre className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {JSON.stringify(stats, null, 2)}
                </pre>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Instructions */}
        <Card className="bg-white dark:bg-gray-800">
          <CardHeader className="bg-gray-50 dark:bg-gray-700">
            <p className="font-semibold text-gray-900 dark:text-white">
              📖 Instructions
            </p>
          </CardHeader>
          <CardBody className="p-6 gap-3 text-sm text-gray-700 dark:text-gray-300">
            <ol className="list-decimal list-inside space-y-2">
              <li>
                Verify health status shows all services configured (Resend, Supabase, Socket.io)
              </li>
              <li>
                Test basic email sending first to confirm Resend API key works
              </li>
              <li>
                Test shipment created and status update notifications with your email
              </li>
              <li>
                Check your email inbox within 5 minutes for delivery confirmation
              </li>
              <li>
                Monitor the Statistics section to verify notifications are being logged to database
              </li>
            </ol>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default NotificationTestPage;
