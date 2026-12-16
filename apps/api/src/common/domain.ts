/**
 * Single source of truth for cross-module domain constants.
 * Mirrored for the frontends in src/constants/domain.ts (customer) and
 * apps/admin/src/constants/domain.ts (admin) - keep all three in sync.
 */

// Tracking numbers are generated ONLY in ShipmentsService.generateTrackingNumber().
// Format: GLX-YY-XXXXX (e.g. GLX-26-ABC12)
export const TRACKING_PREFIX = 'GLX';
export const TRACKING_REGEX = /^GLX-\d{2}-[A-Z0-9]{5}$/;

// Invoice number format: INV-YYYY-XXXXX
export const INVOICE_PREFIX = 'INV';

// Receipt number format: RCP-YYYY-XXXXX
export const RECEIPT_PREFIX = 'RCP';

// Invoice line decomposition of the quoted price
// (freight is the remainder, so these only shape the split).
export const FUEL_SURCHARGE_PCT = 0.05;
export const HANDLING_PCT = 0.03;
export const HANDLING_MIN_CAD = 25;
export const DELIVERY_FEE_CAD = 75;

// Quote validity window (hours)
export const QUOTE_VALIDITY_HOURS = 48;

// Payment due window (days)
export const INVOICE_DUE_DAYS = 14;

// Statuses that trigger a customer email on shipment status change.
// Must be valid ShipmentStatus values (see prisma schema).
export const EMAIL_TRIGGER_STATUSES = [
  'DISPATCHED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CUSTOMS_CLEARANCE',
] as const;

// Shipment statuses before which customers may still edit their booking.
export const CUSTOMER_EDITABLE_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PACKED',
] as const;

// Default pricing (fallback when no lane/rate card matches)
export const DEFAULT_BASE_RATE_CAD_PER_KG = 14;
export const DEFAULT_FUEL_SURCHARGE_PCT = 0.05;
export const DEFAULT_DIM_DIVISOR = 5000;
export const DEFAULT_CAD_TO_UGX = 3800;
