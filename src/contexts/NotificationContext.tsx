import React, { createContext, useContext } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import {
  NotificationsContainer,
  NotificationBell,
} from '../components/notifications/NotificationToast';
import NotificationModal from '../components/notifications/NotificationModal';

interface NotificationContextType {
  notifications: any[];
  addNotification: (
    message: string,
    type?: 'success' | 'error' | 'info' | 'warning',
    options?: any
  ) => string;
  removeNotification: (id: string) => void;
  showModal: (
    title: string,
    message: string,
    type?: 'success' | 'error' | 'info' | 'warning',
    details?: any
  ) => void;
  closeModal: () => void;
  dismissAll: () => void;
  getUnreadCount: () => number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      'useNotificationContext must be used within NotificationProvider'
    );
  }
  return context;
};

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const {
    notifications,
    modalNotification,
    addNotification,
    removeNotification,
    showModal,
    closeModal,
    dismissAll,
  } = useNotifications();

  const getUnreadCount = () => {
    return notifications.filter((n) => n.type === 'info' || n.type === 'warning')
      .length;
  };

  const value: NotificationContextType = {
    notifications,
    addNotification,
    removeNotification,
    showModal,
    closeModal,
    dismissAll,
    getUnreadCount,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {/* Toast Notifications */}
      <NotificationsContainer
        notifications={notifications}
        onDismiss={removeNotification}
      />

      {/* Modal Notification */}
      <NotificationModal
        notification={modalNotification}
        onClose={closeModal}
      />
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
