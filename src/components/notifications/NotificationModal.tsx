import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@heroui/react';
import {
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  Truck,
  MapPin,
  Calendar,
  Package,
} from 'lucide-react';

interface NotificationDetail {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  trackingNumber?: string;
  status?: string;
  location?: string;
  estimatedDelivery?: string;
  hoursUntilDelivery?: number;
  origin?: string;
  destination?: string;
  timestamp: Date;
}

export const NotificationModal: React.FC<{
  notification: NotificationDetail | null;
  onClose: () => void;
}> = ({ notification, onClose }) => {
  if (!notification) return null;

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return (
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
        );
      case 'error':
        return (
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        );
      case 'warning':
        return <Clock className="w-12 h-12 text-yellow-500 mx-auto mb-4" />;
      case 'info':
      default:
        return (
          <Truck className="w-12 h-12 text-blue-500 mx-auto mb-4" />
        );
    }
  };

  const getHeaderColor = () => {
    switch (notification.type) {
      case 'success':
        return 'from-green-100 to-green-50';
      case 'error':
        return 'from-red-100 to-red-50';
      case 'warning':
        return 'from-yellow-100 to-yellow-50';
      case 'info':
      default:
        return 'from-blue-100 to-blue-50';
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md mx-auto"
        >
          <Card className={`bg-gradient-to-br ${getHeaderColor()}`}>
            <div className="relative">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1 hover:bg-gray-200/50 rounded-full transition-colors sm:top-3 sm:right-3"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>

              {/* Content */}
              <div className="p-6 sm:p-8 text-center">
                {getIcon()}
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                  {notification.title}
                </h2>
                <p className="text-gray-700 text-sm sm:text-base mb-6">
                  {notification.message}
                </p>

                {/* Tracking Number */}
                {notification.trackingNumber && (
                  <div className="bg-white rounded-lg p-3 mb-4">
                    <p className="text-xs text-gray-600 mb-1 uppercase font-semibold">
                      Tracking Number
                    </p>
                    <p className="text-lg font-mono font-bold text-gray-900">
                      {notification.trackingNumber}
                    </p>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {notification.status && (
                    <DetailItem
                      icon={<Package className="w-4 h-4" />}
                      label="Status"
                      value={notification.status.replace(/_/g, ' ')}
                    />
                  )}

                  {notification.location && (
                    <DetailItem
                      icon={<MapPin className="w-4 h-4" />}
                      label="Location"
                      value={notification.location}
                    />
                  )}

                  {notification.estimatedDelivery && (
                    <DetailItem
                      icon={<Calendar className="w-4 h-4" />}
                      label="Est. Delivery"
                      value={new Date(
                        notification.estimatedDelivery
                      ).toLocaleDateString()}
                    />
                  )}

                  {notification.hoursUntilDelivery && (
                    <DetailItem
                      icon={<Clock className="w-4 h-4" />}
                      label="Arrives In"
                      value={`${notification.hoursUntilDelivery} hours`}
                    />
                  )}
                </div>

                {/* Route */}
                {notification.origin && notification.destination && (
                  <div className="bg-white rounded-lg p-3 mb-6">
                    <p className="text-xs text-gray-600 mb-2 uppercase font-semibold">
                      Route
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-gray-900">
                        {notification.origin}
                      </span>
                      <Truck className="w-5 h-5 text-blue-500 mx-2" />
                      <span className="font-semibold text-gray-900">
                        {notification.destination}
                      </span>
                    </div>
                  </div>
                )}

                {/* Timestamp */}
                <p className="text-xs text-gray-500">
                  {notification.timestamp.toLocaleString()}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 p-6 sm:p-8 border-t border-gray-200 bg-white">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-lg transition-colors text-sm sm:text-base"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => {
                    window.location.href = `/tracking?trackingNumber=${notification.trackingNumber}`;
                    onClose();
                  }}
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors text-sm sm:text-base"
                >
                  Track
                </button>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DetailItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div className="bg-white rounded-lg p-2 text-left">
    <div className="flex items-center gap-2 mb-1">
      <div className="text-gray-600">{icon}</div>
      <p className="text-xs text-gray-600 uppercase font-semibold">{label}</p>
    </div>
    <p className="text-sm font-semibold text-gray-900 ml-6">{value}</p>
  </div>
);

export default NotificationModal;
