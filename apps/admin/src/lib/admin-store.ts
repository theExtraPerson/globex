"use client";

/**
 * Demo-mode staff store for the admin console (client-only).
 * Mirrors the apps/web demo pattern: when the NestJS API is unreachable the
 * console runs fully on this local store, honestly labelled by DemoBanner.
 * The BFF server action (src/app/actions.ts) is the real-auth path.
 */
import type {
  Invoice, Payment, Shipment, ShopOrder, SupportTicket,
} from "@globex/contracts";
import type { UserRole } from "@globex/types";
import { hoursAgo, daysFromNow, uid } from "@globex/shared";
import { demoModeAllowed } from "./demo-mode";

export const ADMIN_STORE_KEY = "globex-admin-store-v1";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  verified: boolean;
  orders: number;
  spentUsdCents: number;
  joinedAt: string;
}

export interface AdminSession {
  name: string;
  email: string;
  role: UserRole;
}

export interface AdminState {
  session: AdminSession | null;
  shipments: Shipment[];
  orders: ShopOrder[];
  users: StaffUser[];
  payments: Payment[];
  invoices: Invoice[];
  tickets: SupportTicket[];
}

export const DEMO_ADMIN = { email: "ops@globex.ug", password: "globex-ops" };

const seedUsers: StaffUser[] = [
  { id: "usr-001", name: "Eriya Buya", email: "ebuya@globex.ug", phone: "+256700000001", role: "CUSTOMER", verified: true, orders: 4, spentUsdCents: 184_200, joinedAt: hoursAgo(24 * 90).toISOString() },
  { id: "usr-002", name: "Arnold Ejuku", email: "arnold@globex.ug", phone: "+256700000002", role: "CUSTOMER", verified: true, orders: 2, spentUsdCents: 96_400, joinedAt: hoursAgo(24 * 45).toISOString() },
  { id: "usr-003", name: "Grace Nabirye", email: "grace@globex.ug", phone: "+256700000003", role: "CUSTOMER", verified: false, orders: 0, spentUsdCents: 0, joinedAt: hoursAgo(24 * 3).toISOString() },
  { id: "usr-004", name: "Sarah Opio", email: "sarah.opio@globex.ug", phone: "+256700000004", role: "SUPPORT", verified: true, orders: 0, spentUsdCents: 0, joinedAt: hoursAgo(24 * 200).toISOString() },
  { id: "usr-005", name: "Joseph Kato", email: "joseph.kato@globex.ug", phone: "+256700000005", role: "DISPATCHER", verified: true, orders: 0, spentUsdCents: 0, joinedAt: hoursAgo(24 * 180).toISOString() },
  { id: "usr-006", name: "Admin Ops", email: DEMO_ADMIN.email, phone: "+256700000000", role: "ADMIN", verified: true, orders: 0, spentUsdCents: 0, joinedAt: hoursAgo(24 * 400).toISOString() },
];

const seedShipments: Shipment[] = [
  {
    id: "shp-001", trackingNumber: "GLX-7K4M2Q9X", mode: "AIR", cargoType: "GENERAL",
    originCountry: "US", destinationCountry: "UG", cargoDescription: "Nike sneakers + 2 hoodies",
    packages: [{ id: "pkg-1", description: "Shoebox + apparel bundle", weightKg: 3.2, declaredValueUsdCents: 18_000 }],
    totalWeightKg: 3.2, sender: { name: "Amazon Fulfilment", phone: "+1 206 266 1000", email: "ship@amazon.com", addressLine: "440 Terry Ave N", city: "Seattle", countryCode: "US" },
    receiver: { name: "Eriya Buya", phone: "+256700000001", email: "ebuya@globex.ug", addressLine: "Plot 12, Kampala Road", city: "Kampala", countryCode: "UG" },
    fulfilment: "HOME_DELIVERY", insurance: true, currentStage: "IN_TRANSIT", exception: null, events: [],
    documents: [{ id: "doc-1", name: "commercial-invoice.pdf", kind: "invoice", sizeKb: 84, uploadedAt: hoursAgo(90).toISOString() }],
    eta: daysFromNow(6), createdAt: hoursAgo(96).toISOString(), totalUsdCents: 74_890, paid: true, invoiceId: "inv-001",
  },
  {
    id: "shp-002", trackingNumber: "GLX-3P8R5T2W", mode: "SEA", cargoType: "GENERAL",
    originCountry: "GB", destinationCountry: "UG", cargoDescription: "Kitchen appliances set",
    packages: [{ id: "pkg-2", description: "Blender + toaster box", weightKg: 8.1, declaredValueUsdCents: 32_000 }],
    totalWeightKg: 8.1, sender: { name: "Argos Fulfilment", phone: "+44 20 1234 5678", email: "fx@argos.co.uk", addressLine: "1 Castle St", city: "London", countryCode: "GB" },
    receiver: { name: "Arnold Ejuku", phone: "+256700000002", email: "arnold@globex.ug", addressLine: "Bukoto St 4", city: "Kampala", countryCode: "UG" },
    fulfilment: "WAREHOUSE_COLLECTION", insurance: false, currentStage: "DELIVERED", exception: null, events: [],
    documents: [], eta: hoursAgo(24 * 9).toISOString(), createdAt: hoursAgo(24 * 60).toISOString(), totalUsdCents: 48_200, paid: true, invoiceId: "inv-002",
  },
  {
    id: "shp-003", trackingNumber: "GLX-9W2H6N4B", mode: "AIR", cargoType: "ELECTRONICS",
    originCountry: "CN", destinationCountry: "UG", cargoDescription: "Smartphone + case (2 units)",
    packages: [{ id: "pkg-3", description: "Electronics parcel", weightKg: 0.9, declaredValueUsdCents: 52_000 }],
    totalWeightKg: 0.9, sender: { name: "Shenzhen Global Logistics", phone: "+86 755 8888 6666", email: "ops@sz-global.cn", addressLine: "Bao'an District", city: "Shenzhen", countryCode: "CN" },
    receiver: { name: "Grace Nabirye", phone: "+256700000003", email: "grace@globex.ug", addressLine: "Muyenga", city: "Kampala", countryCode: "UG" },
    fulfilment: "HOME_DELIVERY", insurance: true, currentStage: "CUSTOMS_CLEARANCE", exception: "HELD", exceptionReason: "Awaiting proof-of-value invoice for URA valuation",
    events: [], documents: [], eta: daysFromNow(3), createdAt: hoursAgo(120).toISOString(), totalUsdCents: 61_450, paid: false, invoiceId: "inv-003",
  },
  {
    id: "shp-004", trackingNumber: "GLX-5T1J8K3R", mode: "AIR", cargoType: "FRAGILE",
    originCountry: "US", destinationCountry: "UG", cargoDescription: "Ceramic dinnerware set",
    packages: [{ id: "pkg-4", description: "Fragile box — 12 pieces", weightKg: 6.4, declaredValueUsdCents: 24_000 }],
    totalWeightKg: 6.4, sender: { name: "Wayfair DC", phone: "+1 855 929 3247", email: "ship@wayfair.com", addressLine: "123 Logistics Pkwy", city: "Atlanta", countryCode: "US" },
    receiver: { name: "Sarah Opio", phone: "+256700000004", email: "sarah.opio@globex.ug", addressLine: "Naalya", city: "Kampala", countryCode: "UG" },
    fulfilment: "WAREHOUSE_COLLECTION", insurance: true, currentStage: "ARRIVED_IN_UGANDA", exception: null, events: [],
    documents: [], eta: daysFromNow(2), createdAt: hoursAgo(80).toISOString(), totalUsdCents: 52_310, paid: true, invoiceId: "inv-004",
  },
];

const seedOrders: ShopOrder[] = [
  {
    id: "ord-001", orderNumber: "GSO-8D3F2K1M", items: [{ id: "i1", name: "Sony WH-1000XM5", store: "Amazon", quantity: 1, unitPriceUsdCents: 34_900 }],
    status: "SUPPLIER_TRACKING", createdAt: hoursAgo(24 * 12).toISOString(), updatedAt: hoursAgo(6).toISOString(),
    quote: { productUsdCents: 34_900, serviceFeeUsdCents: 2_000, freightUsdCents: 15_000, customsEstimateUsdCents: 6_300, validUntil: hoursAgo(24 * 2).toISOString() },
    paid: true,
  },
  {
    id: "ord-002", orderNumber: "GSO-4K7M9Q2T", items: [{ id: "i2", name: "iPad case + screen protector", store: "Amazon", quantity: 2, unitPriceUsdCents: 2_400 }],
    status: "PURCHASING", createdAt: hoursAgo(24 * 4).toISOString(), updatedAt: hoursAgo(24).toISOString(),
    quote: { productUsdCents: 4_800, serviceFeeUsdCents: 2_000, freightUsdCents: 12_000, customsEstimateUsdCents: 1_800, validUntil: daysFromNow(2) },
    paid: true,
  },
  {
    id: "ord-003", orderNumber: "GSO-1T6W8X4Z", items: [{ id: "i3", name: "Ralph Lauren polo shirt (M)", store: "Nordstrom", quantity: 1, unitPriceUsdCents: 0 }],
    status: "QUOTED", createdAt: hoursAgo(8).toISOString(), updatedAt: hoursAgo(7).toISOString(),
    quote: { productUsdCents: 9_850, serviceFeeUsdCents: 2_000, freightUsdCents: 12_000, customsEstimateUsdCents: 1_800, validUntil: daysFromNow(2) },
    paid: false,
  },
  {
    id: "ord-004", orderNumber: "GSO-6N3B5V7C", items: [{ id: "i4", name: "Puma running shoes (US 10)", store: "Zappos", quantity: 1, unitPriceUsdCents: 8_900 }],
    status: "REQUESTED", createdAt: hoursAgo(2).toISOString(), updatedAt: hoursAgo(2).toISOString(), paid: false,
  },
  {
    id: "ord-005", orderNumber: "GSO-2Y8U1I5O", items: [{ id: "i5", name: "Air fryer 5L", store: "Amazon", quantity: 1, unitPriceUsdCents: 11_000 }],
    status: "DELIVERED", createdAt: hoursAgo(24 * 30).toISOString(), updatedAt: hoursAgo(24 * 20).toISOString(),
    quote: { productUsdCents: 11_000, serviceFeeUsdCents: 2_000, freightUsdCents: 18_000, customsEstimateUsdCents: 2_000, validUntil: hoursAgo(24 * 20).toISOString() },
    paid: true, shipmentId: "shp-002",
  },
];

const seedPayments: Payment[] = [
  { id: "pay-1", transactionId: "TXN-8F2K", description: "Invoice INV-2026-000041", amountUsdCents: 74_890, method: "CARD", status: "SUCCESS", createdAt: hoursAgo(95).toISOString(), invoiceId: "inv-001" },
  { id: "pay-2", transactionId: "TXN-3M7Q", description: "Invoice INV-2026-000042", amountUsdCents: 48_200, method: "MOBILE_MONEY", status: "SUCCESS", createdAt: hoursAgo(24 * 50).toISOString(), invoiceId: "inv-002" },
  { id: "pay-3", transactionId: "TXN-9W1B", description: "Invoice INV-2026-000044", amountUsdCents: 52_310, method: "BANK_TRANSFER", status: "SUCCESS", createdAt: hoursAgo(70).toISOString(), invoiceId: "inv-004" },
  { id: "pay-4", transactionId: "TXN-6X4C", description: "Invoice INV-2026-000047 (order GSO-8D3F2K1M)", amountUsdCents: 58_200, method: "CARD", status: "SUCCESS", createdAt: hoursAgo(6).toISOString() },
];

const seedInvoices: Invoice[] = [
  { id: "inv-001", invoiceNumber: "INV-2026-000041", description: "Air freight GLX-7K4M2Q9X — USA → Uganda", kind: "SHIPMENT", amountUsdCents: 74_890, status: "PAID", issuedAt: hoursAgo(96).toISOString(), dueAt: daysFromNow(8), paidAt: hoursAgo(95).toISOString(), referenceId: "shp-001" },
  { id: "inv-002", invoiceNumber: "INV-2026-000042", description: "Sea freight GLX-3P8R5T2W — UK → Uganda", kind: "SHIPMENT", amountUsdCents: 48_200, status: "PAID", issuedAt: hoursAgo(24 * 55).toISOString(), dueAt: hoursAgo(24 * 20).toISOString(), paidAt: hoursAgo(24 * 50).toISOString(), referenceId: "shp-002" },
  { id: "inv-003", invoiceNumber: "INV-2026-000043", description: "Air freight GLX-9W2H6N4B — China → Uganda", kind: "SHIPMENT", amountUsdCents: 61_450, status: "DUE", issuedAt: hoursAgo(118).toISOString(), dueAt: daysFromNow(2), referenceId: "shp-003" },
  { id: "inv-004", invoiceNumber: "INV-2026-000044", description: "Air freight GLX-5T1J8K3R — USA → Uganda", kind: "SHIPMENT", amountUsdCents: 52_310, status: "PAID", issuedAt: hoursAgo(80).toISOString(), dueAt: daysFromNow(5), paidAt: hoursAgo(70).toISOString(), referenceId: "shp-004" },
  { id: "inv-005", invoiceNumber: "INV-2026-000045", description: "Shop for Me GSO-2Y8U1I5O", kind: "ORDER", amountUsdCents: 33_000, status: "PAID", issuedAt: hoursAgo(24 * 30).toISOString(), dueAt: hoursAgo(24 * 22).toISOString(), paidAt: hoursAgo(24 * 28).toISOString() },
];

const seedTickets: SupportTicket[] = [
  { id: "tkt-001", ticketNumber: "TKT-1024", subject: "Customs hold on GLX-9W2H6N4B", category: "Shipments", status: "OPEN", createdAt: hoursAgo(5).toISOString(), messages: [{ id: "m1", author: "customer", body: "My phone parcel is held at customs. What does URA need from me?", createdAt: hoursAgo(5).toISOString() }], shipmentId: "shp-003" },
  { id: "tkt-002", ticketNumber: "TKT-1023", subject: "Refund request — cancelled order", category: "Payments", status: "IN_PROGRESS", createdAt: hoursAgo(30).toISOString(), messages: [{ id: "m2", author: "customer", body: "Cancelled order GSO-2Y8U1I5O two days ago; no refund yet.", createdAt: hoursAgo(30).toISOString() }, { id: "m3", author: "agent", body: "Refund initiated — allow 3–5 business days.", createdAt: hoursAgo(24).toISOString() }] },
  { id: "tkt-003", ticketNumber: "TKT-1022", subject: "Change delivery address", category: "Shipments", status: "RESOLVED", createdAt: hoursAgo(60).toISOString(), messages: [{ id: "m4", author: "customer", body: "Please deliver GLX-3P8R5T2W to the office.", createdAt: hoursAgo(60).toISOString() }, { id: "m5", author: "agent", body: "Updated — delivered to Bukoto office.", createdAt: hoursAgo(52).toISOString() }] },
];

function seed(): AdminState {
  return {
    session: null,
    shipments: seedShipments,
    orders: seedOrders,
    users: seedUsers,
    payments: seedPayments,
    invoices: seedInvoices,
    tickets: seedTickets,
  };
}

/** Empty state used when demo mode is disabled (production without the explicit flag). */
function emptySeed(): AdminState {
  return {
    session: null,
    shipments: [],
    orders: [],
    users: [],
    payments: [],
    invoices: [],
    tickets: [],
  };
}

class AdminStore {
  private state: AdminState = demoModeAllowed() ? seed() : emptySeed();
  private listeners = new Set<() => void>();
  private hydrated = false;

  hydrate() {
    if (this.hydrated || typeof window === "undefined") return;
    if (!demoModeAllowed()) return; // demo data never hydrates in production builds
    this.hydrated = true;
    try {
      const raw = window.localStorage.getItem(ADMIN_STORE_KEY);
      if (raw) this.state = { ...seed(), ...(JSON.parse(raw) as Partial<AdminState>) };
    } catch {
      /* corrupted storage → reseed */
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(this.state));
    } catch {
      /* storage full/unavailable — demo keeps working in memory */
    }
  }

  subscribe = (cb: () => void) => {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  };

  private emit() {
    this.persist();
    this.listeners.forEach((cb) => cb());
  }

  getSnapshot = (): AdminState => this.state;
  getServerSnapshot = (): AdminState => this.state;

  /** Demo login (any staff email works); real auth goes through the BFF action. */
  login(email: string, _password: string): { ok: true; session: AdminSession } | { ok: false; error: string } {
    if (!demoModeAllowed()) return { ok: false, error: "Service unavailable — the API is offline and demo mode is disabled in production." };
    const staff = this.state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!staff) return { ok: false, error: "No staff account found for that email." };
    const session: AdminSession = { name: staff.name, email: staff.email, role: staff.role };
    this.state = { ...this.state, session };
    this.emit();
    return { ok: true, session };
  }

  logout() {
    this.state = { ...this.state, session: null };
    this.emit();
  }

  advanceShipment(id: string) {
    const shipments = this.state.shipments.map((s) => {
      if (s.id !== id || s.currentStage === "DELIVERED") return s;
      const stages = ["BOOKING_RECEIVED", "RECEIVED_AT_WAREHOUSE", "WEIGHED_AND_REGISTERED", "SHIPMENT_PREPARED", "DISPATCHED", "IN_TRANSIT", "ARRIVED_IN_UGANDA", "CUSTOMS_CLEARANCE", "READY_FOR_HANDOVER", "DELIVERED"] as const;
      const idx = stages.indexOf(s.currentStage);
      return { ...s, currentStage: stages[Math.min(idx + 1, stages.length - 1)] ?? s.currentStage, events: [...s.events, { stage: s.currentStage, occurredAt: new Date().toISOString(), note: "Updated by ops" }] };
    });
    this.state = { ...this.state, shipments };
    this.emit();
  }

  clearHold(id: string) {
    const shipments = this.state.shipments.map((s) => (s.id === id ? { ...s, exception: null, exceptionReason: undefined } : s));
    this.state = { ...this.state, shipments };
    this.emit();
  }

  approveOrderQuote(id: string) {
    const orders = this.state.orders.map((o) => (o.id === id && o.status === "QUOTED" ? { ...o, status: "AWAITING_PAYMENT", updatedAt: new Date().toISOString() } : o));
    this.state = { ...this.state, orders };
    this.emit();
  }

  updateUserRole(id: string, role: UserRole) {
    const users = this.state.users.map((u) => (u.id === id ? { ...u, role } : u));
    this.state = { ...this.state, users };
    this.emit();
  }

  resolveTicket(id: string) {
    const tickets = this.state.tickets.map((t) => (t.id === id ? { ...t, status: "RESOLVED" } : t));
    this.state = { ...this.state, tickets };
    this.emit();
  }

  resetDemo() {
    this.state = { ...seed(), session: this.state.session };
    this.emit();
  }
}

export const adminStore = new AdminStore();
