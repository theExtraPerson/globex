import { useEffect, useRef } from 'react';
import { socketService } from '../services/socketService';

export interface ShipmentUpdateEvent {
  shipmentId: string;
  status: string;
  currentLocation?: {
    latitude: number;
    longitude: number;
  };
  estimatedDelivery?: string;
  lastUpdated: string;
  notes?: string;
}

export interface NotificationEvent {
  id: string;
  userId: string;
  type: 'shipment_update' | 'delivery_reminder' | 'document_upload' | 'payment_due';
  title: string;
  message: string;
  shipmentId?: string;
  createdAt: string;
  read: boolean;
}

export const useSocket = (userId: string | null) => {
  const connectedRef = useRef(false);

  useEffect(() => {
    if (userId && !connectedRef.current) {
      socketService.connect(userId);
      socketService.subscribeToUserShipments(userId);
      connectedRef.current = true;

      return () => {
        socketService.unsubscribeFromUserShipments(userId);
      };
    }
  }, [userId]);

  return socketService;
};

export const useShipmentUpdates = (
  trackingNumber: string,
  onUpdate?: (data: ShipmentUpdateEvent) => void
) => {
  useEffect(() => {
    if (!trackingNumber) return;

    socketService.connect('guest'); // Guest connection for tracking
    socketService.subscribeToShipment(trackingNumber);

    const handleUpdate = (data: ShipmentUpdateEvent) => {
      onUpdate?.(data);
    };

    socketService.on('shipment:updated', handleUpdate);

    return () => {
      socketService.off('shipment:updated', handleUpdate);
      socketService.unsubscribeFromShipment(trackingNumber);
    };
  }, [trackingNumber, onUpdate]);
};

export const useNotifications = (
  userId: string | null,
  onNotification?: (data: NotificationEvent) => void
) => {
  useEffect(() => {
    if (!userId) return;

    const handleNotification = (data: NotificationEvent) => {
      onNotification?.(data);
    };

    socketService.on('notification:new', handleNotification);

    return () => {
      socketService.off('notification:new', handleNotification);
    };
  }, [userId, onNotification]);
};

export const useDeliveryReminders = (
  userId: string | null,
  onReminder?: (data: any) => void
) => {
  useEffect(() => {
    if (!userId) return;

    const handleReminder = (data: any) => {
      onReminder?.(data);
    };

    socketService.on('delivery:reminder', handleReminder);

    return () => {
      socketService.off('delivery:reminder', handleReminder);
    };
  }, [userId, onReminder]);
};

export const useBatchShipmentUpdates = (
  userId: string | null,
  onUpdate?: (data: ShipmentUpdateEvent[]) => void
) => {
  useEffect(() => {
    if (!userId) return;

    const handleUpdate = (data: ShipmentUpdateEvent[]) => {
      onUpdate?.(data);
    };

    socketService.on('shipments:batch_update', handleUpdate);

    return () => {
      socketService.off('shipments:batch_update', handleUpdate);
    };
  }, [userId, onUpdate]);
};

export default socketService;
