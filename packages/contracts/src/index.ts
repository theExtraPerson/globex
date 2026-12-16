import { z } from "zod";

/* ---------- Shipment stage machine (10 stages, 4 phases — guide A7) ---------- */

export const STAGES = [
  "BOOKING_RECEIVED",
  "RECEIVED_AT_WAREHOUSE",
  "WEIGHED_AND_REGISTERED",
  "SHIPMENT_PREPARED",
  "DISPATCHED",
  "IN_TRANSIT",
  "ARRIVED_IN_UGANDA",
  "CUSTOMS_CLEARANCE",
  "READY_FOR_HANDOVER",
  "DELIVERED",
] as const;
export type Stage = (typeof STAGES)[number];

export type Phase = "Origin" | "International" | "Uganda" | "Handover";

export const STAGE_META: Record<Stage, { label: string; phase: Phase; tone: "info" | "accent" | "warning" | "success" }> = {
  BOOKING_RECEIVED: { label: "Booking received", phase: "Origin", tone: "info" },
  RECEIVED_AT_WAREHOUSE: { label: "Received at overseas warehouse", phase: "Origin", tone: "info" },
  WEIGHED_AND_REGISTERED: { label: "Weighed & registered", phase: "Origin", tone: "info" },
  SHIPMENT_PREPARED: { label: "Shipment prepared", phase: "Origin", tone: "info" },
  DISPATCHED: { label: "Dispatched from origin", phase: "International", tone: "accent" },
  IN_TRANSIT: { label: "In transit", phase: "International", tone: "accent" },
  ARRIVED_IN_UGANDA: { label: "Arrived in Uganda", phase: "Uganda", tone: "info" },
  CUSTOMS_CLEARANCE: { label: "Customs clearance", phase: "Uganda", tone: "warning" },
  READY_FOR_HANDOVER: { label: "Ready for collection / delivery", phase: "Handover", tone: "success" },
  DELIVERED: { label: "Delivered", phase: "Handover", tone: "success" },
};

export const PHASES: Phase[] = ["Origin", "International", "Uganda", "Handover"];

export type ExceptionStatus = "HELD" | "DELAYED" | "DAMAGED" | "RETURNED" | null;

/* ---------- Core entities ---------- */

export type FreightMode = "AIR" | "SEA";
export type CargoType = "GENERAL" | "FRAGILE" | "ELECTRONICS" | "PERISHABLE";
export type Fulfilment = "WAREHOUSE_COLLECTION" | "HOME_DELIVERY";

export interface Party {
  name: string;
  phone: string;
  email?: string;
  addressLine: string;
  city: string;
  countryCode: string;
}

export interface PackageItem {
  id: string;
  description: string;
  weightKg: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  declaredValueUsdCents: number;
}

export interface QuoteLine {
  label: string;
  usdCents: number;
  hint?: string;
  estimate?: boolean;
}

export interface Quote {
  id: string;
  mode: FreightMode;
  originCountry: string;
  destinationCountry: string;
  cargoType: CargoType;
  weightKg: number;
  chargeableWeightKg: number;
  lines: QuoteLine[];
  insurance: boolean;
  totalUsdCents: number;
  validUntil: string;
  createdAt: string;
}

export interface ShipmentDocument {
  id: string;
  name: string;
  kind: "photo" | "invoice" | "document";
  sizeKb: number;
  uploadedAt: string;
}

export interface ShipmentEvent {
  stage: Stage;
  occurredAt: string;
  note?: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  mode: FreightMode;
  cargoType: CargoType;
  originCountry: string;
  destinationCountry: string;
  cargoDescription: string;
  packages: PackageItem[];
  totalWeightKg: number;
  sender: Party;
  receiver: Party;
  fulfilment: Fulfilment;
  insurance: boolean;
  currentStage: Stage;
  exception: ExceptionStatus;
  exceptionReason?: string;
  events: ShipmentEvent[];
  documents: ShipmentDocument[];
  eta: string;
  createdAt: string;
  totalUsdCents: number;
  paid: boolean;
  invoiceId?: string;
  photo?: string;
}

export type OrderStatus = "REQUESTED" | "QUOTED" | "AWAITING_PAYMENT" | "PURCHASING" | "SUPPLIER_TRACKING" | "AT_WAREHOUSE" | "SHIPPING" | "DELIVERED" | "CANCELLED" | "REFUNDED";

export interface OrderItem {
  id: string;
  name: string;
  link?: string;
  store: string;
  quantity: number;
  unitPriceUsdCents: number;
  image?: string;
  variant?: string;
}

export interface ShopOrder {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  status: OrderStatus;
  budgetUsdCents?: number;
  notes?: string;
  quote?: { productUsdCents: number; serviceFeeUsdCents: number; freightUsdCents: number; customsEstimateUsdCents: number; validUntil: string };
  createdAt: string;
  updatedAt: string;
  shipmentId?: string;
  paid: boolean;
}

export type InvoiceStatus = "PAID" | "DUE" | "OVERDUE" | "REFUNDED";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  description: string;
  kind: "SHIPMENT" | "ORDER" | "SERVICE";
  amountUsdCents: number;
  status: InvoiceStatus;
  issuedAt: string;
  dueAt: string;
  paidAt?: string;
  referenceId?: string;
}

export type PaymentMethod = "CARD" | "MOBILE_MONEY" | "BANK_TRANSFER" | "INVOICE_LATER";
export type PaymentStatus = "SUCCESS" | "PENDING" | "FAILED";

export interface Payment {
  id: string;
  transactionId: string;
  description: string;
  amountUsdCents: number;
  method: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
  invoiceId?: string;
}

export interface Address {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  line: string;
  city: string;
  countryCode: string;
  isDefault: boolean;
}

export type NotificationCategory = "SHIPMENT" | "ORDER" | "PAYMENT" | "ANNOUNCEMENT" | "PROMOTION";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export interface TicketMessage {
  id: string;
  author: "customer" | "agent";
  body: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: "Shipments" | "Payments" | "Account" | "Shopping" | "Claims";
  status: TicketStatus;
  createdAt: string;
  messages: TicketMessage[];
  shipmentId?: string;
}

export interface UserSettings {
  currency: "USD" | "UGX";
  language: "en";
  timezone: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  whatsappAlerts: boolean;
  promotions: boolean;
  twoFactor: boolean;
  dataSaver: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  customerId: string;
  verified: boolean;
  avatar?: string;
  settings: UserSettings;
}

/* ---------- Form schemas (shared client validation) ---------- */

export const PartySchema = z.object({
  name: z.string().min(2, "Enter a full name").max(120),
  phone: z.string().regex(/^\+?[0-9]{9,15}$/, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  addressLine: z.string().min(3, "Enter a street address").max(200),
  city: z.string().min(2, "Enter a city").max(80),
  countryCode: z.string().length(2),
});

export const PackageSchema = z.object({
  id: z.string(),
  description: z.string().min(3, "Describe the contents").max(500),
  weightKg: z.coerce.number().positive("Weight must be greater than 0").max(2000),
  lengthCm: z.coerce.number().positive().max(500).optional(),
  widthCm: z.coerce.number().positive().max(500).optional(),
  heightCm: z.coerce.number().positive().max(500).optional(),
  declaredValueUsdCents: z.coerce.number().int().nonnegative(),
});

export const QuoteRequestSchema = z.object({
  mode: z.enum(["AIR", "SEA"]),
  cargoType: z.enum(["GENERAL", "FRAGILE", "ELECTRONICS", "PERISHABLE"]),
  originCountry: z.string().length(2, "Select an origin country"),
  destinationCountry: z.string().length(2, "Select a destination country"),
  weightKg: z.coerce.number().positive("Enter the total weight").max(20000),
  packageCount: z.coerce.number().int().min(1).max(100),
  insurance: z.boolean(),
});
export type QuoteRequestInput = z.infer<typeof QuoteRequestSchema>;

export const LoginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const RegisterSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().regex(/^\+?[0-9]{9,15}$/, "Enter a valid phone number"),
  password: z.string().min(8, "Use at least 8 characters"),
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

export const PurchaseRequestSchema = z.object({
  link: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  name: z.string().min(2, "Name the product"),
  description: z.string().min(10, "Add colour, size, model or other details"),
  quantity: z.coerce.number().int().min(1).max(50),
  store: z.string().min(1, "Choose a store"),
  budgetUsd: z.coerce.number().positive().optional(),
});

export const ContactSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  topic: z.string().min(1, "Choose a topic"),
  message: z.string().min(10, "Tell us a little more"),
});

export const TicketSchema = z.object({
  subject: z.string().min(4, "Add a short subject"),
  category: z.enum(["Shipments", "Payments", "Account", "Shopping", "Claims"]),
  shipmentId: z.string().optional(),
  message: z.string().min(10, "Describe the issue"),
});

export const AddressSchema = z.object({
  label: z.string().min(2, "e.g. Home, Office"),
  recipient: z.string().min(2, "Enter the recipient name"),
  phone: z.string().regex(/^\+?[0-9]{9,15}$/, "Enter a valid phone number"),
  line: z.string().min(3, "Enter a street address"),
  city: z.string().min(2, "Enter a city"),
  countryCode: z.string().length(2),
  isDefault: z.boolean(),
});

/* ---------- Pricing engine (demo rate card, mirrors backend rate-card shape) ---------- */

export const RATE_CARD = {
  AIR: { perKgUsdCents: 1150, baseUsdCents: 2500, etaDays: 7 },
  SEA: { perKgUsdCents: 320, baseUsdCents: 1500, etaDays: 35 },
  serviceFeeUsdCents: 2000,
  insuranceRate: 0.03,
  deliveryFeeUsdCents: 1500,
  customsEstimateRate: 0.18,
};

export function priceQuote(input: QuoteRequestInput, declaredValueUsdCents = 0): Omit<Quote, "id" | "createdAt"> {
  const rate = RATE_CARD[input.mode];
  const chargeable = Math.max(input.weightKg, input.packageCount * 2);
  const freight = Math.round(chargeable * rate.perKgUsdCents + rate.baseUsdCents);
  const lines: QuoteLine[] = [
    { label: `${input.mode === "AIR" ? "Air" : "Sea"} freight (${chargeable} kg chargeable)`, usdCents: freight, hint: "Chargeable weight is the greater of actual weight and volumetric weight." },
    { label: "Service fee", usdCents: RATE_CARD.serviceFeeUsdCents },
  ];
  let insurance = 0;
  if (input.insurance) {
    insurance = Math.max(500, Math.round(declaredValueUsdCents * RATE_CARD.insuranceRate));
    lines.push({ label: "Insurance premium (3% of declared value)", usdCents: insurance, hint: "Covers loss or damage up to the declared value. Excludes prohibited goods and inadequate packaging." });
  }
  const total = lines.reduce((s, l) => s + l.usdCents, 0);
  return {
    mode: input.mode,
    originCountry: input.originCountry,
    destinationCountry: input.destinationCountry,
    cargoType: input.cargoType,
    weightKg: input.weightKg,
    chargeableWeightKg: chargeable,
    lines,
    insurance: input.insurance,
    totalUsdCents: total,
    validUntil: new Date(Date.now() + 48 * 3600000).toISOString(),
  };
}

export const COUNTRIES: { code: string; name: string; flag: string }[] = [
  { code: "UG", name: "Uganda", flag: "🇺🇬" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CN", name: "China", flag: "🇨🇳" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "KE", name: "Kenya", flag: "🇰🇪" },
  { code: "TZ", name: "Tanzania", flag: "🇹🇿" },
  { code: "RW", name: "Rwanda", flag: "🇷🇼" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "TR", name: "Türkiye", flag: "🇹🇷" },
  { code: "IN", name: "India", flag: "🇮🇳" },
];

export function countryName(code: string): string {
  return COUNTRIES.find((c) => c.code === code)?.name ?? code;
}
export function countryFlag(code: string): string {
  return COUNTRIES.find((c) => c.code === code)?.flag ?? "🏳️";
}