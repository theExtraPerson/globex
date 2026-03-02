import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, AlertCircle, Clock, Truck } from 'lucide-react';

interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  trackingNumber?: string;
  duration?: number;
  timestamp: Date;
}

export const NotificationToast: React.FC<{
  notification: NotificationMessage;
  onDismiss: (id: string) => void;
}> = ({ notification, onDismiss }) => {
  useEffect(() => {
    if (notification.duration !== 0) {
      const timer = setTimeout(
        () => onDismiss(notification.id),
        notification.duration || 4000
      );
      return () => clearTimeout(timer);
    }
  }, [notification, onDismiss]);

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <Check className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'info':
      default:
        return <Truck className="w-5 h-5 text-blue-500" />;
    }
  };

  const getBgColor = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-green-50 border-l-4 border-green-500';
      case 'error':
        return 'bg-red-50 border-l-4 border-red-500';
      case 'warning':
        return 'bg-yellow-50 border-l-4 border-yellow-500';
      case 'info':
      default:
        return 'bg-blue-50 border-l-4 border-blue-500';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 400, y: 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 400 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className={`${getBgColor()} rounded-lg shadow-lg p-4 max-w-sm mx-auto mb-3 flex items-start gap-3 backdrop-blur-sm`}
    >
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
      <div className="flex-grow min-w-0">
        {notification.title && (
          <h3 className="font-semibold text-gray-900 text-sm">
            {notification.title}
          </h3>
        )}
        <p className="text-gray-700 text-sm mt-1">{notification.message}</p>
        {notification.trackingNumber && (
          <p className="text-xs text-gray-600 mt-2 font-mono bg-gray-200 bg-opacity-50 px-2 py-1 rounded inline-block">
            {notification.trackingNumber}
          </p>
        )}
      </div>
      <button
        onClick={() => onDismiss(notification.id)}
        className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </motion.div>
  );
};

export const NotificationsContainer: React.FC<{
  notifications: NotificationMessage[];
  onDismiss: (id: string) => void;
}> = ({ notifications, onDismiss }) => {
  return (
    <div className="fixed bottom-0 right-0 pointer-events-none z-50 p-4 sm:p-6 max-w-sm">
      <div className="pointer-events-auto flex flex-col gap-2">
        <AnimatePresence>
          {notifications.map((notification) => (
            <NotificationToast
              key={notification.id}
              notification={notification}
              onDismiss={onDismiss}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export const NotificationBell: React.FC<{
  count: number;
  onClick: () => void;
  unread: boolean;
}> = ({ count, onClick, unread }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      aria-label={`Notifications (${count})`}
    >
      <Bell className="w-6 h-6 text-gray-700 dark:text-gray-300" />
      {count > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`absolute top-0 right-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${
            unread ? 'bg-red-500' : 'bg-gray-400'
          }`}
        >
          {count > 9 ? '9+' : count}
        </motion.div>
      )}
      {unread && (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 rounded-full border-2 border-red-500 opacity-0"
        />
      )}
    </motion.button>
  );
};
