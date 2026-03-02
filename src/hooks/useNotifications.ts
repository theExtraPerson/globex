import { useState, useCallback, useRef } from 'react';

interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  trackingNumber?: string;
  duration?: number;
  timestamp: Date;
}

interface NotificationDetail extends NotificationMessage {
  status?: string;
  location?: string;
  estimatedDelivery?: string;
  hoursUntilDelivery?: number;
  origin?: string;
  destination?: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const [modalNotification, setModalNotification] =
    useState<NotificationDetail | null>(null);
  const notificationCounterRef = useRef(0);

  const addNotification = useCallback(
    (
      message: string,
      type: 'success' | 'error' | 'info' | 'warning' = 'info',
      options?: {
        title?: string;
        trackingNumber?: string;
        duration?: number;
      }
    ) => {
      const id = `notification-${++notificationCounterRef.current}`;
      const notification: NotificationMessage = {
        id,
        type,
        title: options?.title,
        message,
        trackingNumber: options?.trackingNumber,
        duration: options?.duration ?? 4000,
        timestamp: new Date(),
      };

      setNotifications((prev) => [...prev, notification]);

      return id;
    },
    []
  );

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const showModal = useCallback(
    (
      title: string,
      message: string,
      type: 'success' | 'error' | 'info' | 'warning' = 'info',
      details?: Partial<NotificationDetail>
    ) => {
      const id = `notification-${++notificationCounterRef.current}`;
      setModalNotification({
        id,
        type,
        title,
        message,
        timestamp: new Date(),
        ...details,
      });
    },
    []
  );

  const closeModal = useCallback(() => {
    setModalNotification(null);
  }, []);

  const dismissAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    modalNotification,
    addNotification,
    removeNotification,
    showModal,
    closeModal,
    dismissAll,
  };
};

export default useNotifications;
