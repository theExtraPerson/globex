// Data Management Utilities for Globex
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
  avatar?: string;
  phone?: string;
  company?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  id: string;
  userId: string;
  origin: string;
  destination: string;
  status: 'pending' | 'in_transit' | 'customs_clearance' | 'out_for_delivery' | 'delivered' | 'cancelled';
  estimatedDelivery: string;
  actualDelivery?: string;
  type: 'sea_freight' | 'air_freight' | 'road_transport';
  weight: number;
  dimensions: string;
  description?: string;
  cadPrice: number;
  ugxPrice: number;
  trackingNumber: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusUpdate[];
}

export interface StatusUpdate {
  status: Shipment['status'];
  timestamp: string;
  location?: string;
  notes?: string;
}

export interface Quote {
  id: string;
  userId?: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions: string;
  description?: string;
  cadPrice: number;
  ugxPrice: number;
  status: 'pending' | 'accepted' | 'converted' | 'expired';
  validUntil: string;
  createdAt: string;
  convertedToShipmentId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  read: boolean;
  createdAt: string;
  relatedId?: string;
  relatedType?: 'shipment' | 'quote' | 'invoice';
}

export interface Invoice {
  id: string;
  userId: string;
  shipmentId: string;
  amount: number;
  currency: 'CAD' | 'UGX';
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string;
  paidAt?: string;
  createdAt: string;
}

// Storage Keys
const STORAGE_KEYS = {
  users: 'globex_users',
  shipments: 'globex_shipments',
  quotes: 'globex_quotes',
  notifications: 'globex_notifications',
  invoices: 'globex_invoices',
  currentUser: 'globex_current_user'
} as const;

// Generic CRUD Operations
class DataManager<T extends { id: string }> {
  constructor(private storageKey: string) {}

  // Get all items
  getAll(): T[] {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  // Get item by ID
  getById(id: string): T | null {
    const items = this.getAll();
    return items.find(item => item.id === id) || null;
  }

  // Get items by user ID
  getByUserId(userId: string): T[] {
    const items = this.getAll();
    return items.filter(item => 'userId' in item && (item as any).userId === userId);
  }

  // Create new item
  create(item: T): T {
    const items = this.getAll();
    const newItem = {
      ...item,
      id: item.id || this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    items.push(newItem);
    this.saveAll(items);
    return newItem;
  }

  // Update existing item
  update(id: string, updates: Partial<T>): T | null {
    const items = this.getAll();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return null;

    const updatedItem = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    items[index] = updatedItem;
    this.saveAll(items);
    return updatedItem;
  }

  // Delete item
  delete(id: string): boolean {
    const items = this.getAll();
    const filteredItems = items.filter(item => item.id !== id);
    if (filteredItems.length === items.length) return false;
    
    this.saveAll(filteredItems);
    return true;
  }

  // Save all items
  private saveAll(items: T[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(items));
  }

  // Generate unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Clear all data
  clear(): void {
    localStorage.removeItem(this.storageKey);
  }
}

// Specific Data Managers
export const userManager = new DataManager<User>(STORAGE_KEYS.users);
export const shipmentManager = new DataManager<Shipment>(STORAGE_KEYS.shipments);
export const quoteManager = new DataManager<Quote>(STORAGE_KEYS.quotes);
export const notificationManager = new DataManager<Notification>(STORAGE_KEYS.notifications);
export const invoiceManager = new DataManager<Invoice>(STORAGE_KEYS.invoices);

// Specialized Functions
export const shipmentUtils = {
  // Generate tracking number
  generateTrackingNumber(): string {
    const prefix = 'GLX';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  },

  // Create shipment from quote
  createFromQuote(quote: Quote, userId: string): Shipment {
    const shipment: Shipment = {
      id: '',
      userId,
      origin: quote.origin,
      destination: quote.destination,
      status: 'pending',
      estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks
      type: 'sea_freight', // Default
      weight: quote.weight,
      dimensions: quote.dimensions,
      description: quote.description,
      cadPrice: quote.cadPrice,
      ugxPrice: quote.ugxPrice,
      trackingNumber: shipmentUtils.generateTrackingNumber(),
      createdAt: '',
      updatedAt: '',
      statusHistory: [{
        status: 'pending',
        timestamp: new Date().toISOString(),
        notes: 'Shipment created from quote'
      }]
    };

    const createdShipment = shipmentManager.create(shipment);
    
    // Update quote status
    quoteManager.update(quote.id, { 
      status: 'converted', 
      convertedToShipmentId: createdShipment.id 
    });

    return createdShipment;
  },

  // Update shipment status
  updateStatus(shipmentId: string, newStatus: Shipment['status'], location?: string, notes?: string): Shipment | null {
    const shipment = shipmentManager.getById(shipmentId);
    if (!shipment) return null;

    const statusUpdate: StatusUpdate = {
      status: newStatus,
      timestamp: new Date().toISOString(),
      location,
      notes
    };

    const updates: Partial<Shipment> = {
      status: newStatus,
      statusHistory: [...shipment.statusHistory, statusUpdate]
    };

    if (newStatus === 'delivered') {
      updates.actualDelivery = new Date().toISOString();
    }

    return shipmentManager.update(shipmentId, updates);
  }
};

// Notification Utils
export const notificationUtils = {
  // Create notification
  create(userId: string, title: string, message: string, type: Notification['type'] = 'info', relatedId?: string, relatedType?: Notification['relatedType']): Notification {
    const notification: Notification = {
      id: '',
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: '',
      relatedId,
      relatedType
    };

    return notificationManager.create(notification);
  },

  // Mark as read
  markAsRead(notificationId: string): boolean {
    const updated = notificationManager.update(notificationId, { read: true });
    return !!updated;
  },

  // Get unread count for user
  getUnreadCount(userId: string): number {
    return notificationManager.getByUserId(userId).filter(n => !n.read).length;
  },

  // Create shipment status notification
  createShipmentStatusNotification(userId: string, shipment: Shipment, newStatus: Shipment['status']): void {
    const statusMessages = {
      pending: 'Your shipment has been received and is being processed',
      in_transit: 'Your shipment is now in transit',
      customs_clearance: 'Your shipment is going through customs clearance',
      out_for_delivery: 'Your shipment is out for delivery',
      delivered: 'Your shipment has been delivered successfully',
      cancelled: 'Your shipment has been cancelled'
    };

    this.create(
      userId,
      'Shipment Status Update',
      `${statusMessages[newStatus]} (${shipment.trackingNumber})`,
      newStatus === 'delivered' ? 'success' : 'info',
      shipment.id,
      'shipment'
    );
  }
};

// Data seeding function
export const seedInitialData = (): void => {
  // Check if data already exists
  if (userManager.getAll().length > 0) return;

  console.log('Seeding initial data...');

  // Seed sample user
  const sampleUser = userManager.create({
    id: 'user-1',
    email: 'john.doe@example.com',
    name: 'John Doe',
    role: 'customer',
    phone: '+1-555-123-4567',
    company: 'ABC Imports Ltd.',
    avatar: 'https://img.heroui.chat/image/avatar?w=100&h=100&u=1',
    createdAt: '',
    updatedAt: ''
  });

  // Seed sample shipments
  const sampleShipments = [
    {
      id: 'ship-1',
      userId: sampleUser.id,
      origin: 'Toronto, Canada',
      destination: 'Kampala, Uganda',
      status: 'in_transit' as const,
      estimatedDelivery: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'sea_freight' as const,
      weight: 1250,
      dimensions: '200×150×100 cm',
      description: 'Electronics and machinery parts',
      cadPrice: 17500,
      ugxPrice: 49000000,
      trackingNumber: 'GLX-12345678-ABCD',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      statusHistory: [
        { status: 'pending' as const, timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), notes: 'Shipment created' },
        { status: 'in_transit' as const, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), location: 'Montreal Port', notes: 'Departed from origin port' }
      ]
    },
    {
      id: 'ship-2',
      userId: sampleUser.id,
      origin: 'Vancouver, Canada',
      destination: 'Entebbe, Uganda',
      status: 'customs_clearance' as const,
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'air_freight' as const,
      weight: 450,
      dimensions: '120×80×60 cm',
      description: 'Medical supplies',
      cadPrice: 6300,
      ugxPrice: 17640000,
      trackingNumber: 'GLX-12345679-EFGH',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      statusHistory: [
        { status: 'pending' as const, timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), notes: 'Shipment created' },
        { status: 'in_transit' as const, timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), location: 'Vancouver Airport', notes: 'Shipped via air freight' },
        { status: 'customs_clearance' as const, timestamp: new Date().toISOString(), location: 'Entebbe Airport', notes: 'Arrived at destination, processing customs' }
      ]
    }
  ];

  sampleShipments.forEach(shipment => shipmentManager.create(shipment));

  // Seed sample notifications
  const sampleNotifications = [
    {
      id: 'notif-1',
      userId: sampleUser.id,
      title: 'Shipment Status Update',
      message: 'Your shipment GLX-12345678-ABCD is now in transit',
      type: 'info' as const,
      read: false,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      relatedId: 'ship-1',
      relatedType: 'shipment' as const
    },
    {
      id: 'notif-2',
      userId: sampleUser.id,
      title: 'Customs Clearance Required',
      message: 'Your shipment GLX-12345679-EFGH requires additional documentation for customs',
      type: 'warning' as const,
      read: false,
      createdAt: new Date().toISOString(),
      relatedId: 'ship-2',
      relatedType: 'shipment' as const
    }
  ];

  sampleNotifications.forEach(notification => notificationManager.create(notification));

  console.log('Initial data seeded successfully');
};

// Export storage keys for direct access if needed
export { STORAGE_KEYS };
