import axios from 'axios';

const DEFAULT_API_BASE_URL = 'https://api.globexshipping.ca/api';
const rawApiBaseUrl = import.meta.env.VITE_API_URL || DEFAULT_API_BASE_URL;
const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '');

interface TestEmailPayload {
  recipientEmail?: string;
  trackingNumber?: string;
  origin?: string;
  destination?: string;
  recipientName?: string;
}

interface TestStatusUpdatePayload {
  recipientEmail: string;
  trackingNumber: string;
  status: string;
  location?: string;
  origin: string;
  destination: string;
}

class NotificationApiService {
  /**
   * Test email endpoint
   */
  async testSendEmail() {
    try {
      const response = await axios.get(`${API_BASE_URL}/notifications/test/send-email`);
      return response.data;
    } catch (error) {
      console.error('❌ Error testing email:', error);
      throw error;
    }
  }

  /**
   * Test shipment created notification
   */
  async testShipmentCreated(payload: TestEmailPayload) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/notifications/test/shipment-created`,
        payload
      );
      return response.data;
    } catch (error) {
      console.error('❌ Error testing shipment created notification:', error);
      throw error;
    }
  }

  /**
   * Test status update notification
   */
  async testStatusUpdate(payload: TestStatusUpdatePayload) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/notifications/test/status-update`,
        payload
      );
      return response.data;
    } catch (error) {
      console.error('❌ Error testing status update notification:', error);
      throw error;
    }
  }

  /**
   * Get notification statistics
   */
  async getNotificationStats() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/notifications/stats`
      );
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching notification statistics:', error);
      throw error;
    }
  }

  /**
   * Get failed notifications
   */
  async getFailedNotifications() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/notifications/failed`
      );
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching failed notifications:', error);
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/notifications/health`
      );
      return response.data;
    } catch (error) {
      console.error('❌ Error checking notification service health:', error);
      throw error;
    }
  }
}

export const notificationApiService = new NotificationApiService();

export default NotificationApiService;
