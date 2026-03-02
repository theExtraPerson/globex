/**
 * Admin Dashboard Types & Interfaces
 * Comprehensive type definitions for admin system
 */

// ========== ROLE & PERMISSION TYPES ==========

export type AdminRole = 'ADMIN' | 'DISPATCHER' | 'CARRIER' | 'SUPPORT';

export interface RolePermissions {
  canViewAllShipments: boolean;
  canEditShipments: boolean;
  canViewAllQuotes: boolean;
  canApproveQuotes: boolean;
  canManageUsers: boolean;
  canViewAnalytics: boolean;
  canViewPayments: boolean;
  canManageCarriers: boolean;
  scope: 'GLOBAL' | 'COUNTRY_SPECIFIC' | 'ASSIGNED_ONLY';
  countries?: string[]; // For country-scoped roles
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  avatar?: string;
  phone?: string;
  country?: string;
  active: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ========== SHIPMENT MANAGEMENT TYPES ==========

export interface AdminShipment {
  id: string;
  trackingNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  origin: string;
  destination: string;
  weight: number;
  type: 'SEA_FREIGHT' | 'AIR_FREIGHT' | 'ROAD_TRANSPORT' | 'RAIL_FREIGHT';
  status: ShipmentStatus;
  createdAt: Date;
  estimatedDelivery: Date;
  actualDelivery?: Date;
  currentLocation?: string;
  cadPrice?: number;
  ugxPrice?: number;
  notes?: string;
}

export type ShipmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'CUSTOMS_CLEARANCE'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface ShipmentFilter {
  status?: ShipmentStatus;
  type?: string;
  country?: string;
  dateFrom?: Date;
  dateTo?: Date;
  customerId?: string;
  searchText?: string;
}

// ========== QUOTE MANAGEMENT TYPES ==========

export interface AdminQuote {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions: string;
  description?: string;
  cadPrice: number;
  ugxPrice: number;
  status: QuoteStatus;
  validUntil: Date;
  createdAt: Date;
  notes?: string;
}

export type QuoteStatus = 'PENDING' | 'ACCEPTED' | 'CONVERTED' | 'EXPIRED' | 'REJECTED';

export interface QuoteAction {
  id: string;
  action: 'APPROVE' | 'REJECT' | 'EXTEND';
  reason?: string;
  approvedBy: string;
  timestamp: Date;
}

// ========== ANALYTICS TYPES ==========

export interface AnalyticsMetrics {
  totalShipments: number;
  totalQuotes: number;
  totalRevenue: number;
  avgDeliveryTime: number;
  onTimeDeliveryRate: number;
  customerCount: number;
  activeCarriers: number;
}

export interface TimeSeriesData {
  date: string;
  value: number;
  label?: string;
}

export interface ChartData {
  name: string;
  value: number;
  percentage?: number;
}

export interface Revenue {
  date: Date;
  cad: number;
  ugx: number;
  shipments: number;
}

export interface RevenueMetrics {
  thisMonth: number;
  lastMonth: number;
  growth: number;
  byWeek: TimeSeriesData[];
  byCountry: { country: string; revenue: number }[];
}

export interface DeliveryMetrics {
  onTime: number;
  late: number;
  onTimeRate: number;
  avgDays: number;
  byType: { type: string; rate: number }[];
}

// ========== USER MANAGEMENT TYPES ==========

export interface CustomerProfile {
  id: string;
  email: string;
  name: string;
  company?: string;
  phone?: string;
  shipmentCount: number;
  totalSpent: number;
  lastShipment?: Date;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  joinDate: Date;
}

export interface PaymentInfo {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  currency: 'CAD' | 'UGX';
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  invoiceId?: string;
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  notes?: string;
}

// ========== NOTIFICATION & ACTIVITY TYPES ==========

export interface AdminActivity {
  id: string;
  type: 'SHIPMENT_UPDATE' | 'QUOTE_ACTION' | 'USER_ACTION' | 'PAYMENT_UPDATE';
  title: string;
  description: string;
  relatedId?: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  timestamp: Date;
  actor: string;
}

export interface AdminNotification {
  id: string;
  type: 'URGENT' | 'INFO' | 'WARNING';
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  createdAt: Date;
}

// ========== BULK ACTION TYPES ==========

export interface BulkActionPayload {
  action: 'UPDATE_STATUS' | 'ASSIGN_CARRIER' | 'SEND_REMINDER' | 'EXPORT';
  selectedIds: string[];
  params?: Record<string, any>;
}

// ========== COUNTRY & REGION TYPES ==========

export interface CountryConfig {
  code: string;
  name: string;
  currency: string;
  timezone: string;
  agents: string[];
}

export const COUNTRY_CONFIG: Record<string, CountryConfig> = {
  US: {
    code: 'US',
    name: 'United States',
    currency: 'CAD',
    timezone: 'America/Chicago',
    agents: []
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    currency: 'CAD',
    timezone: 'America/Toronto',
    agents: []
  },
  CN: {
    code: 'CN',
    name: 'China',
    currency: 'CNY',
    timezone: 'Asia/Shanghai',
    agents: []
  },
  AE: {
    code: 'AE',
    name: 'United Arab Emirates',
    currency: 'AED',
    timezone: 'Asia/Dubai',
    agents: []
  }
};

// ========== DASHBOARD STATE TYPES ==========

export interface AdminDashboardState {
  user: AdminUser | null;
  permissions: RolePermissions | null;
  isLoading: boolean;
  error?: string;
  selectedCountries: string[];
}

export interface FilterState {
  shipmentStatus?: ShipmentStatus;
  quoteStatus?: QuoteStatus;
  dateRange?: [Date, Date];
  country?: string;
  searchQuery?: string;
}
