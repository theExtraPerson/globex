// Simple JSON Database Structure for Globex
// This provides a foundation for future backend integration

export interface DatabaseSchema {
  users: {
    [id: string]: {
      id: string;
      email: string;
      name: string;
      role: 'admin' | 'customer';
      avatar?: string;
      phone?: string;
      company?: string;
      createdAt: string;
      updatedAt: string;
      preferences: {
        currency: 'CAD' | 'UGX';
        notifications: boolean;
        theme: 'light' | 'dark';
      };
    };
  };
  shipments: {
    [id: string]: {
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
      statusHistory: Array<{
        status: string;
        timestamp: string;
        location?: string;
        notes?: string;
      }>;
    };
  };
  quotes: {
    [id: string]: {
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
    };
  };
  notifications: {
    [id: string]: {
      id: string;
      userId: string;
      title: string;
      message: string;
      type: 'info' | 'success' | 'warning' | 'danger';
      read: boolean;
      createdAt: string;
      relatedId?: string;
      relatedType?: 'shipment' | 'quote' | 'invoice';
    };
  };
  invoices: {
    [id: string]: {
      id: string;
      userId: string;
      shipmentId: string;
      amount: number;
      currency: 'CAD' | 'UGX';
      status: 'pending' | 'paid' | 'overdue' | 'cancelled';
      dueDate: string;
      paidAt?: string;
      createdAt: string;
      items: Array<{
        description: string;
        quantity: number;
        unitPrice: number;
        total: number;
      }>;
    };
  };
  analytics: {
    [id: string]: {
      id: string;
      userId?: string; // null for system-wide analytics
      metric: string;
      value: number;
      metadata: Record<string, any>;
      timestamp: string;
    };
  };
}

// Database configuration
export const DB_CONFIG = {
  version: '1.0.0',
  lastMigration: '',
  settings: {
    autoBackup: true,
    backupInterval: 24 * 60 * 60 * 1000, // 24 hours
    maxBackups: 5,
    compressionEnabled: false
  }
};

// Sample database structure for development
export const sampleDatabase: DatabaseSchema = {
  users: {
    'user-1': {
      id: 'user-1',
      email: 'john.doe@example.com',
      name: 'John Doe',
      role: 'customer',
      phone: '+1-555-123-4567',
      company: 'ABC Imports Ltd.',
      avatar: 'https://img.heroui.chat/image/avatar?w=100&h=100&u=1',
      createdAt: '2024-01-15T10:30:00.000Z',
      updatedAt: '2024-01-20T14:22:00.000Z',
      preferences: {
        currency: 'CAD',
        notifications: true,
        theme: 'light'
      }
    },
    'admin-1': {
      id: 'admin-1',
      email: 'admin@globex.com',
      name: 'Globex Admin',
      role: 'admin',
      phone: '+1-555-000-0001',
      company: 'Globex Freight Services',
      avatar: 'https://img.heroui.chat/image/avatar?w=100&h=100&u=admin',
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-20T09:15:00.000Z',
      preferences: {
        currency: 'CAD',
        notifications: true,
        theme: 'light'
      }
    }
  },
  shipments: {
    'ship-1': {
      id: 'ship-1',
      userId: 'user-1',
      origin: 'Toronto, Canada',
      destination: 'Kampala, Uganda',
      status: 'in_transit',
      estimatedDelivery: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'sea_freight',
      weight: 1250,
      dimensions: '200×150×100 cm',
      description: 'Electronics and machinery parts',
      cadPrice: 17500,
      ugxPrice: 49000000,
      trackingNumber: 'GLX-12345678-ABCD',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      statusHistory: [
        {
          status: 'in_transit',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Atlantic Ocean',
          notes: 'Vessel departed from Montreal Port'
        },
        {
          status: 'pending',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Toronto, Canada',
          notes: 'Shipment created and processed'
        }
      ]
    },
    'ship-2': {
      id: 'ship-2',
      userId: 'user-1',
      origin: 'Vancouver, Canada',
      destination: 'Entebbe, Uganda',
      status: 'customs_clearance',
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'air_freight',
      weight: 450,
      dimensions: '120×80×60 cm',
      description: 'Medical supplies',
      cadPrice: 6300,
      ugxPrice: 17640000,
      trackingNumber: 'GLX-12345679-EFGH',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      statusHistory: [
        {
          status: 'customs_clearance',
          timestamp: new Date().toISOString(),
          location: 'Entebbe Airport, Uganda',
          notes: 'Arrived at destination, processing customs clearance'
        },
        {
          status: 'in_transit',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Dubai International Airport',
          notes: 'Transit through Dubai hub'
        },
        {
          status: 'pending',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          location: 'Vancouver, Canada',
          notes: 'Air freight shipment created'
        }
      ]
    }
  },
  quotes: {},
  notifications: {
    'notif-1': {
      id: 'notif-1',
      userId: 'user-1',
      title: 'Shipment Status Update',
      message: 'Your shipment GLX-12345678-ABCD is now in transit across the Atlantic Ocean',
      type: 'info',
      read: false,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      relatedId: 'ship-1',
      relatedType: 'shipment'
    },
    'notif-2': {
      id: 'notif-2',
      userId: 'user-1',
      title: 'Customs Clearance in Progress',
      message: 'Your air freight shipment GLX-12345679-EFGH has arrived in Uganda and is undergoing customs clearance',
      type: 'warning',
      read: false,
      createdAt: new Date().toISOString(),
      relatedId: 'ship-2',
      relatedType: 'shipment'
    }
  },
  invoices: {},
  analytics: {
    'analytics-1': {
      id: 'analytics-1',
      userId: 'user-1',
      metric: 'total_shipments',
      value: 2,
      metadata: {
        period: 'current_month',
        currency: 'CAD'
      },
      timestamp: new Date().toISOString()
    }
  }
};

// Database utility functions
export class SimpleJSONDB {
  private dbName: string;
  private data: DatabaseSchema;

  constructor(dbName: string = 'globex_db') {
    this.dbName = dbName;
    this.data = this.loadDatabase();
  }

  // Load database from localStorage or return empty structure
  private loadDatabase(): DatabaseSchema {
    const stored = localStorage.getItem(this.dbName);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.warn('Failed to parse stored database, using sample data:', error);
      }
    }
    
    // Initialize with sample data if no database exists
    this.saveDatabase(sampleDatabase);
    return sampleDatabase;
  }

  // Save database to localStorage
  private saveDatabase(data: DatabaseSchema = this.data): void {
    try {
      localStorage.setItem(this.dbName, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save database:', error);
    }
  }

  // Get all records from a table
  getTable<T extends keyof DatabaseSchema>(tableName: T): DatabaseSchema[T] {
    return this.data[tableName];
  }

  // Get single record by ID
  getRecord<T extends keyof DatabaseSchema>(
    tableName: T, 
    id: string
  ): DatabaseSchema[T][string] | null {
    const record = this.data[tableName][id];
    return typeof record !== "undefined" ? record as DatabaseSchema[T][string] : null;
  }

  // Insert new record
  insertRecord<T extends keyof DatabaseSchema>(
    tableName: T, 
    record: DatabaseSchema[T][string]
  ): DatabaseSchema[T][string] {
    const id = record.id || this.generateId();
    const newRecord = {
      ...record,
      id,
      ...(record.hasOwnProperty('createdAt') ? { createdAt: (record as any).createdAt } : {}),
      ...(record.hasOwnProperty('updatedAt') ? { updatedAt: new Date().toISOString() } : {}),
    };
    
    this.data[tableName][id] = newRecord;
    this.saveDatabase();
    return newRecord;
  }

  // Update existing record
  updateRecord<T extends keyof DatabaseSchema>(
    tableName: T, 
    id: string, 
    updates: Partial<DatabaseSchema[T][string]>
  ): DatabaseSchema[T][string] | null {
    const existing = this.data[tableName][id];
    if (!existing) return null;

    const updated = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    } as DatabaseSchema[T][string];

    this.data[tableName][id] = updated;
    this.saveDatabase();
    return updated;
  }

  // Delete record
  deleteRecord<T extends keyof DatabaseSchema>(
    tableName: T, 
    id: string
  ): boolean {
    if (!this.data[tableName][id]) return false;
    
    delete this.data[tableName][id];
    this.saveDatabase();
    return true;
  }

  // Search records by criteria
  searchRecords<T extends keyof DatabaseSchema>(
    tableName: T,
    criteria: (record: DatabaseSchema[T][string]) => boolean
  ): DatabaseSchema[T][string][] {
    return Object.values(this.data[tableName]).filter(criteria);
  }

  // Generate unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Clear all data
  clearDatabase(): void {
    this.data = {
      users: {},
      shipments: {},
      quotes: {},
      notifications: {},
      invoices: {},
      analytics: {}
    };
    this.saveDatabase();
  }

  // Export database
  exportDatabase(): string {
    return JSON.stringify(this.data, null, 2);
  }

  // Import database
  importDatabase(jsonData: string): boolean {
    try {
      const imported = JSON.parse(jsonData);
      this.data = imported;
      this.saveDatabase();
      return true;
    } catch (error) {
      console.error('Failed to import database:', error);
      return false;
    }
  }
}

// Global database instance
export const db = new SimpleJSONDB('globex_database');

// Migration utilities for future use
export const migrations = {
  v1_0_0: () => {
    console.log('Running migration v1.0.0...');
    // Add any data structure migrations here
  }
};
