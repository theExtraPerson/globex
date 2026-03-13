import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../stores/authStore';

interface ShipmentUpdateEvent {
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

interface NotificationEvent {
  id: string;
  userId: string;
  type: 'shipment_update' | 'delivery_reminder' | 'document_upload' | 'payment_due';
  title: string;
  message: string;
  shipmentId?: string;
  createdAt: string;
  read: boolean;
}

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  constructor() {
    this.initializeSocket();
  }

  private initializeSocket() {
    if (this.socket) return;

    const baseUrl = import.meta.env.VITE_SOCKET_URL || 'https://api.globexshipping.ca';
    const socketUrl = baseUrl.replace(/\/+$/, '') + '/notifications';

    this.socket = io(socketUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      transports: ['websocket'],
      autoConnect: false,
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Socket.io connected:', this.socket?.id);
      this.emit('socket:connected', { socketId: this.socket?.id });
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket.io disconnected');
      this.emit('socket:disconnected', {});
    });

    this.socket.on('error', (error) => {
      console.error('🔴 Socket.io error:', error);
      this.emit('socket:error', { error });
    });

    // Listen for shipment updates from backend
    this.socket.on('shipment:updated', (data: ShipmentUpdateEvent) => {
      console.log('📦 Shipment updated:', data);
      this.emit('shipment:updated', data);
    });

    // Listen for notifications
    this.socket.on('notification:new', (data: NotificationEvent) => {
      console.log('🔔 New notification:', data);
      this.emit('notification:new', data);
    });

    // Listen for delivery reminders
    this.socket.on('delivery:reminder', (data: any) => {
      console.log('⏰ Delivery reminder:', data);
      this.emit('delivery:reminder', data);
    });

    // Listen for batch shipment updates
    this.socket.on('shipments:batch_update', (data: ShipmentUpdateEvent[]) => {
      console.log('📊 Batch shipment update:', data);
      this.emit('shipments:batch_update', data);
    });
  }

  connect(userId: string) {
    if (!this.socket) {
      this.initializeSocket();
    }
    
    if (!this.socket?.connected) {
      const token = useAuthStore.getState().token;
      if (!token) {
        console.warn('Socket connection blocked: missing auth token');
        return;
      }
      this.socket.auth = { token };
      this.socket?.connect();
      // Emit user identification
      this.socket?.emit('user:identify', { userId });
    }
  }

  disconnect() {
    if (this.socket?.connected) {
      this.socket.disconnect();
    }
  }

  // Subscribe to shipment updates
  subscribeToShipment(trackingNumber: string) {
    this.socket?.emit('shipment:subscribe', { trackingNumber });
  }

  unsubscribeFromShipment(trackingNumber: string) {
    this.socket?.emit('shipment:unsubscribe', { trackingNumber });
  }

  // Subscribe to all user shipments
  subscribeToUserShipments(userId: string) {
    this.socket?.emit('user:shipments:subscribe', { userId });
  }

  unsubscribeFromUserShipments(userId: string) {
    this.socket?.emit('user:shipments:unsubscribe', { userId });
  }

  // Request manual status update (for testing/admin)
  requestShipmentUpdate(shipmentId: string) {
    this.socket?.emit('shipment:request_update', { shipmentId });
  }

  // Event listener pattern
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }
}

// Export singleton instance
export const socketService = new SocketService();

// For testing/debugging
if (import.meta.env.DEV) {
  (window as any).socketService = socketService;
}
