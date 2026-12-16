import type {
  Address, AppNotification, Invoice, OrderItem, Payment, PaymentMethod, Quote,
  Shipment, ShipmentDocument, ShopOrder, SupportTicket, User, UserSettings,
} from "./contracts";
import { RATE_CARD } from "./contracts";
import {
  DEMO_CREDENTIALS, seedAddresses, seedInvoices, seedNotifications, seedOrders,
  seedPayments, seedShipments, seedTickets, seedUser,
} from "./demo-data";
import { daysFromNow, hoursAgo, randomRef, uid } from "./utils";
import { demoModeAllowed } from "./demo-mode";

export interface Account { email: string; password: string; user: User }

export interface GlobexState {
  user: User | null;
  accounts: Account[];
  shipments: Shipment[];
  orders: ShopOrder[];
  invoices: Invoice[];
  payments: Payment[];
  addresses: Address[];
  notifications: AppNotification[];
  tickets: SupportTicket[];
  cart: OrderItem[];
  bookingDraft: { key: string; values: Record<string, unknown>; step: number; savedAt: string } | null;
  waitlist: string[];
  guestCurrency: "USD" | "UGX";
}

const STORAGE_KEY = "globex-web-store-v1";

function seedState(): GlobexState {
  return {
    user: null,
    accounts: [{ email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password, user: seedUser }],
    shipments: seedShipments,
    orders: seedOrders,
    invoices: seedInvoices,
    payments: seedPayments,
    addresses: seedAddresses,
    notifications: seedNotifications,
    tickets: seedTickets,
    cart: [],
    bookingDraft: null,
    waitlist: [],
    guestCurrency: "USD",
  };
}

/** Empty state used when demo mode is disabled (production without the explicit flag). */
function emptyState(): GlobexState {
  return {
    user: null,
    accounts: [],
    shipments: [],
    orders: [],
    invoices: [],
    payments: [],
    addresses: [],
    notifications: [],
    tickets: [],
    cart: [],
    bookingDraft: null,
    waitlist: [],
    guestCurrency: "USD",
  };
}

const SERVER_STATE = demoModeAllowed() ? seedState() : emptyState();

type Listener = () => void;

class GlobexStore {
  private state: GlobexState = SERVER_STATE;
  private listeners = new Set<Listener>();
  private hydrated = false;

  hydrate() {
    if (this.hydrated || typeof window === "undefined") return;
    if (!demoModeAllowed()) return; // demo data never hydrates in production builds
    this.hydrated = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GlobexState;
        this.state = { ...seedState(), ...parsed };
      }
    } catch {
      this.state = seedState();
    }
    this.emit();
  }

  subscribe = (fn: Listener) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = (): GlobexState => this.state;
  getServerSnapshot = (): GlobexState => SERVER_STATE;

  private emit() {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        /* storage full or unavailable — keep in-memory state */
      }
    }
    this.listeners.forEach((fn) => fn());
  }

  private set(patch: Partial<GlobexState>) {
    this.state = { ...this.state, ...patch };
    this.emit();
  }

  private notify(n: Omit<AppNotification, "id" | "createdAt" | "read">) {
    this.set({
      notifications: [{ ...n, id: uid(), createdAt: new Date().toISOString(), read: false }, ...this.state.notifications],
    });
  }

  /* ---------- auth ---------- */

  login(email: string, password: string): { ok: true; user: User } | { ok: false; error: string } {
    if (!demoModeAllowed()) return { ok: false, error: "Sign-in is temporarily unavailable — please try again shortly." };
    const account = this.state.accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
    if (!account || account.password !== password) {
      return { ok: false, error: "Email or password is incorrect." };
    }
    this.set({ user: account.user });
    return { ok: true, user: account.user };
  }

  register(input: { name: string; email: string; phone: string; password: string }): { ok: true; user: User } | { ok: false; error: string } {
    if (!demoModeAllowed()) return { ok: false, error: "Sign-up is temporarily unavailable — please try again shortly." };
    if (this.state.accounts.some((a) => a.email.toLowerCase() === input.email.toLowerCase())) {
      return { ok: false, error: "An account with this email already exists. Try logging in." };
    }
    const user: User = {
      id: uid(),
      name: input.name,
      email: input.email,
      phone: input.phone,
      customerId: `GLX${new Date().getFullYear()}${String(this.state.accounts.length + 1).padStart(3, "0")}`,
      verified: false,
      settings: { ...seedUser.settings, twoFactor: false },
    };
    this.set({ accounts: [...this.state.accounts, { email: input.email, password: input.password, user }], user });
    this.notify({ category: "ANNOUNCEMENT", title: "Welcome to Globex", body: "Verify your phone number to unlock higher shipping limits and pay-later options.", link: "/app/settings" });
    return { ok: true, user };
  }

  verifyPhone() {
    if (!this.state.user) return;
    const user = { ...this.state.user, verified: true };
    this.set({
      user,
      accounts: this.state.accounts.map((a) => (a.email === user.email ? { ...a, user } : a)),
    });
    this.notify({ category: "ANNOUNCEMENT", title: "Phone verified", body: "Your account is verified. Higher limits and pay-later options are now unlocked." });
  }

  logout() {
    this.set({ user: null });
  }

  updateSettings(patch: Partial<UserSettings>) {
    if (!this.state.user) {
      // Guests can still switch display currency on marketing pages.
      if (patch.currency) this.set({ guestCurrency: patch.currency });
      return;
    }
    const user = { ...this.state.user, settings: { ...this.state.user.settings, ...patch } };
    this.set({ user, accounts: this.state.accounts.map((a) => (a.email === user.email ? { ...a, user } : a)) });
  }

  updateProfile(patch: Partial<Pick<User, "name" | "phone">>) {
    if (!this.state.user) return;
    const user = { ...this.state.user, ...patch };
    this.set({ user, accounts: this.state.accounts.map((a) => (a.email === user.email ? { ...a, user } : a)) });
  }

  /* ---------- booking ---------- */

  saveBookingDraft(key: string, values: Record<string, unknown>, step: number) {
    this.set({ bookingDraft: { key, values, step, savedAt: new Date().toISOString() } });
  }

  clearBookingDraft() {
    this.set({ bookingDraft: null });
  }

  createBooking(input: {
    quote: Quote;
    sender: Shipment["sender"];
    receiver: Shipment["receiver"];
    fulfilment: Shipment["fulfilment"];
    packages: Shipment["packages"];
    cargoDescription: string;
    documents: ShipmentDocument[];
    payNow: boolean;
    method?: PaymentMethod;
    idempotencyKey: string;
  }): Shipment | null {
    if (!demoModeAllowed()) return null;
    const existing = this.state.shipments.find((s) => s.id === input.idempotencyKey);
    if (existing) return existing;

    const trackingNumber = randomRef("GLX");
    const deliveryFee = input.fulfilment === "HOME_DELIVERY" ? RATE_CARD.deliveryFeeUsdCents : 0;
    const total = input.quote.totalUsdCents + deliveryFee;
    const invoiceId = uid();
    const now = new Date().toISOString();
    const shipment: Shipment = {
      id: input.idempotencyKey,
      trackingNumber,
      mode: input.quote.mode,
      cargoType: input.quote.cargoType,
      originCountry: input.quote.originCountry,
      destinationCountry: input.quote.destinationCountry,
      cargoDescription: input.cargoDescription,
      packages: input.packages,
      totalWeightKg: input.packages.reduce((s, p) => s + p.weightKg, 0),
      sender: input.sender,
      receiver: input.receiver,
      fulfilment: input.fulfilment,
      insurance: input.quote.insurance,
      currentStage: "BOOKING_RECEIVED",
      exception: null,
      events: [{ stage: "BOOKING_RECEIVED", occurredAt: now, note: input.payNow ? "Booking confirmed and payment received." : "Booking confirmed. Invoice issued — payment due before dispatch." }],
      documents: input.documents,
      eta: daysFromNow(input.quote.mode === "AIR" ? RATE_CARD.AIR.etaDays : RATE_CARD.SEA.etaDays),
      createdAt: now,
      totalUsdCents: total,
      paid: input.payNow,
      invoiceId,
      photo: "/assets/packages.jpg",
    };
    const invoice: Invoice = {
      id: invoiceId,
      invoiceNumber: `INV-2026-${String(140 + this.state.invoices.length).padStart(6, "0")}`,
      description: `Shipment booking ${trackingNumber} (${input.packages.length} package${input.packages.length > 1 ? "s" : ""})`,
      kind: "SHIPMENT",
      amountUsdCents: total,
      status: input.payNow ? "PAID" : "DUE",
      issuedAt: now,
      dueAt: daysFromNow(3),
      paidAt: input.payNow ? now : undefined,
      referenceId: shipment.id,
    };
    const payments = input.payNow
      ? [{
          id: uid(), transactionId: `PAY-GLX-2026-${String(140 + this.state.payments.length).padStart(4, "0")}`,
          description: `Shipment booking ${trackingNumber}`, amountUsdCents: total,
          method: input.method ?? "CARD", status: "SUCCESS" as const, createdAt: now, invoiceId,
        }, ...this.state.payments]
      : this.state.payments;

    this.set({ shipments: [shipment, ...this.state.shipments], invoices: [invoice, ...this.state.invoices], payments, bookingDraft: null });
    this.notify({ category: "SHIPMENT", title: `Booking confirmed: ${trackingNumber}`, body: "We will receive your cargo at the origin warehouse and keep you updated at every stage.", link: `/app/shipments/${shipment.id}` });
    return shipment;
  }

  uploadDocument(shipmentId: string, doc: ShipmentDocument) {
    this.set({
      shipments: this.state.shipments.map((s) => (s.id === shipmentId ? { ...s, documents: [...s.documents, doc] } : s)),
    });
    const shipment = this.state.shipments.find((s) => s.id === shipmentId);
    if (shipment?.exception === "HELD" && doc.kind === "invoice") {
      this.set({
        shipments: this.state.shipments.map((s) =>
          s.id === shipmentId
            ? { ...s, exception: null, exceptionReason: undefined, events: [...s.events, { stage: s.currentStage, occurredAt: new Date().toISOString(), note: "Invoice received — forwarded to customs for release." }] }
            : s,
        ),
      });
      this.notify({ category: "SHIPMENT", title: `Document received: ${shipment.trackingNumber}`, body: "Your invoice was forwarded to customs. Clearance usually completes within 48 hours.", link: `/app/shipments/${shipmentId}` });
    }
  }

  /* ---------- payments ---------- */

  payInvoice(invoiceId: string, method: PaymentMethod): Payment | null {
    if (!demoModeAllowed()) return null;
    const invoice = this.state.invoices.find((i) => i.id === invoiceId);
    if (!invoice || invoice.status === "PAID") return null;
    const now = new Date().toISOString();
    const payment: Payment = {
      id: uid(),
      transactionId: `PAY-GLX-2026-${String(140 + this.state.payments.length).padStart(4, "0")}`,
      description: invoice.description,
      amountUsdCents: invoice.amountUsdCents,
      method,
      status: "SUCCESS",
      createdAt: now,
      invoiceId,
    };
    this.set({
      payments: [payment, ...this.state.payments],
      invoices: this.state.invoices.map((i) => (i.id === invoiceId ? { ...i, status: "PAID", paidAt: now } : i)),
      shipments: this.state.shipments.map((s) => (s.invoiceId === invoiceId ? { ...s, paid: true } : s)),
    });
    this.notify({ category: "PAYMENT", title: "Payment received", body: `${invoice.description} is now paid. A receipt is available under Payments & Invoices.`, link: "/app/payments" });
    return payment;
  }

  /* ---------- addresses ---------- */

  saveAddress(address: Address) {
    const exists = this.state.addresses.some((a) => a.id === address.id);
    let next = exists ? this.state.addresses.map((a) => (a.id === address.id ? address : a)) : [...this.state.addresses, address];
    if (address.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === address.id }));
    this.set({ addresses: next });
  }

  deleteAddress(id: string) {
    const removed = this.state.addresses.find((a) => a.id === id);
    let next = this.state.addresses.filter((a) => a.id !== id);
    if (removed?.isDefault && next.length > 0) next = next.map((a, i) => ({ ...a, isDefault: i === 0 }));
    this.set({ addresses: next });
    return removed ?? null;
  }

  restoreAddress(address: Address) {
    this.set({ addresses: [...this.state.addresses, address] });
  }

  /* ---------- notifications ---------- */

  markRead(id: string) {
    this.set({ notifications: this.state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) });
  }

  markAllRead() {
    this.set({ notifications: this.state.notifications.map((n) => ({ ...n, read: true })) });
  }

  /* ---------- support ---------- */

  createTicket(input: { subject: string; category: SupportTicket["category"]; message: string; shipmentId?: string }): SupportTicket | null {
    if (!demoModeAllowed()) return null;
    const ticket: SupportTicket = {
      id: uid(),
      ticketNumber: randomRef("TKT"),
      subject: input.subject,
      category: input.category,
      status: "OPEN",
      createdAt: new Date().toISOString(),
      shipmentId: input.shipmentId,
      messages: [{ id: uid(), author: "customer", body: input.message, createdAt: new Date().toISOString() }],
    };
    this.set({ tickets: [ticket, ...this.state.tickets] });
    this.notify({ category: "ANNOUNCEMENT", title: `Ticket ${ticket.ticketNumber} created`, body: "Our support team replies within 4 business hours (8AM–8PM EAT).", link: `/app/support/${ticket.id}` });
    window.setTimeout(() => {
      const current = this.state.tickets.find((t) => t.id === ticket.id);
      if (!current || current.status !== "OPEN") return;
      this.set({
        tickets: this.state.tickets.map((t) =>
          t.id === ticket.id
            ? {
                ...t, status: "IN_PROGRESS",
                messages: [...t.messages, { id: uid(), author: "agent", body: "Thanks for reaching out — a support agent has picked up your ticket and is reviewing the details now.", createdAt: new Date().toISOString() }],
              }
            : t,
        ),
      });
    }, 6000);
    return ticket;
  }

  replyTicket(id: string, body: string) {
    this.set({
      tickets: this.state.tickets.map((t) =>
        t.id === id ? { ...t, messages: [...t.messages, { id: uid(), author: "customer", body, createdAt: new Date().toISOString() }] } : t,
      ),
    });
  }

  /* ---------- shop for me ---------- */

  createOrder(input: { items: OrderItem[]; notes?: string; budgetUsdCents?: number }): ShopOrder | null {
    if (!demoModeAllowed()) return null;
    const now = new Date().toISOString();
    const order: ShopOrder = {
      id: uid(),
      orderNumber: randomRef("GSO"),
      items: input.items,
      status: "REQUESTED",
      notes: input.notes,
      budgetUsdCents: input.budgetUsdCents,
      createdAt: now,
      updatedAt: now,
      paid: false,
    };
    this.set({ orders: [order, ...this.state.orders] });
    this.notify({ category: "ORDER", title: `Request received: ${order.orderNumber}`, body: "Our sourcing team is checking availability and will send a quote within 24 hours.", link: `/app/orders/${order.id}` });
    // Demo sourcing desk: staff quote arrives shortly after the request.
    window.setTimeout(() => {
      const current = this.state.orders.find((o) => o.id === order.id);
      if (!current || current.status !== "REQUESTED") return;
      const product = current.items.reduce((s, i) => s + i.unitPriceUsdCents * i.quantity, 0);
      const quote = {
        productUsdCents: product,
        serviceFeeUsdCents: RATE_CARD.serviceFeeUsdCents,
        freightUsdCents: 4500,
        customsEstimateUsdCents: Math.round(product * RATE_CARD.customsEstimateRate),
        validUntil: daysFromNow(2),
      };
      this.set({ orders: this.state.orders.map((o) => (o.id === order.id ? { ...o, status: "QUOTED", quote, updatedAt: new Date().toISOString() } : o)) });
      this.notify({ category: "ORDER", title: `Quote ready: ${order.orderNumber}`, body: "Review the price breakdown and approve within 48 hours to lock this price.", link: `/app/orders/${order.id}` });
    }, 5000);
    return order;
  }

  approveOrderQuote(id: string) {
    this.set({ orders: this.state.orders.map((o) => (o.id === id && o.status === "QUOTED" ? { ...o, status: "AWAITING_PAYMENT", updatedAt: new Date().toISOString() } : o)) });
  }

  payOrder(id: string, method: PaymentMethod): ShopOrder | null {
    if (!demoModeAllowed()) return null;
    const order = this.state.orders.find((o) => o.id === id);
    if (!order || !order.quote || order.paid) return null;
    const total = order.quote.productUsdCents + order.quote.serviceFeeUsdCents + order.quote.freightUsdCents + order.quote.customsEstimateUsdCents;
    const now = new Date().toISOString();
    const invoiceId = uid();
    const invoice: Invoice = {
      id: invoiceId,
      invoiceNumber: `INV-2026-${String(140 + this.state.invoices.length).padStart(6, "0")}`,
      description: `Shopping order ${order.orderNumber} (${order.items.length} item${order.items.length > 1 ? "s" : ""})`,
      kind: "ORDER",
      amountUsdCents: total,
      status: "PAID",
      issuedAt: now,
      dueAt: now,
      paidAt: now,
      referenceId: order.id,
    };
    const payment: Payment = {
      id: uid(), transactionId: `PAY-GLX-2026-${String(140 + this.state.payments.length).padStart(4, "0")}`,
      description: invoice.description, amountUsdCents: total, method, status: "SUCCESS", createdAt: now, invoiceId,
    };
    const updated: ShopOrder = { ...order, status: "PURCHASING", paid: true, updatedAt: now };
    this.set({
      orders: this.state.orders.map((o) => (o.id === id ? updated : o)),
      invoices: [invoice, ...this.state.invoices],
      payments: [payment, ...this.state.payments],
    });
    this.notify({ category: "ORDER", title: `Purchase started: ${order.orderNumber}`, body: "Payment received. We are buying your item(s) now and will record supplier tracking.", link: `/app/orders/${id}` });
    window.setTimeout(() => {
      const current = this.state.orders.find((o) => o.id === id);
      if (!current || current.status !== "PURCHASING") return;
      this.set({ orders: this.state.orders.map((o) => (o.id === id ? { ...o, status: "SUPPLIER_TRACKING", updatedAt: new Date().toISOString() } : o)) });
      this.notify({ category: "ORDER", title: `Order purchased: ${order.orderNumber}`, body: "Supplier tracking recorded. Your parcel is on the way to our origin warehouse.", link: `/app/orders/${id}` });
    }, 9000);
    return updated;
  }

  cancelOrder(id: string) {
    const order = this.state.orders.find((o) => o.id === id);
    if (!order) return;
    const refundable = order.paid && (order.status === "AWAITING_PAYMENT" || order.status === "PURCHASING" || order.status === "QUOTED");
    this.set({ orders: this.state.orders.map((o) => (o.id === id ? { ...o, status: refundable ? "REFUNDED" : "CANCELLED", updatedAt: new Date().toISOString() } : o)) });
    if (refundable && order.quote) {
      const total = order.quote.productUsdCents + order.quote.serviceFeeUsdCents + order.quote.freightUsdCents + order.quote.customsEstimateUsdCents;
      this.set({
        invoices: this.state.invoices.map((i) => (i.referenceId === id ? { ...i, status: "REFUNDED" } : i)),
        payments: [{
          id: uid(), transactionId: `RFD-GLX-2026-${String(140 + this.state.payments.length).padStart(4, "0")}`,
          description: `Refund for ${order.orderNumber}`, amountUsdCents: -total, method: "MOBILE_MONEY", status: "SUCCESS", createdAt: new Date().toISOString(),
        }, ...this.state.payments],
      });
    }
    this.notify({ category: "ORDER", title: `Order ${refundable ? "refunded" : "cancelled"}: ${order.orderNumber}`, body: refundable ? "Your payment will be refunded to the original method within 3–5 business days." : "The request was cancelled. No charge was made.", link: `/app/orders/${id}` });
  }

  /* ---------- cart ---------- */

  addToCart(item: OrderItem) {
    const existing = this.state.cart.find((c) => c.name === item.name && c.store === item.store);
    if (existing) {
      this.set({ cart: this.state.cart.map((c) => (c.id === existing.id ? { ...c, quantity: c.quantity + item.quantity } : c)) });
    } else {
      this.set({ cart: [...this.state.cart, item] });
    }
  }

  setCartQty(id: string, quantity: number) {
    if (quantity <= 0) {
      this.set({ cart: this.state.cart.filter((c) => c.id !== id) });
    } else {
      this.set({ cart: this.state.cart.map((c) => (c.id === id ? { ...c, quantity } : c)) });
    }
  }

  removeFromCart(id: string): OrderItem | null {
    const removed = this.state.cart.find((c) => c.id === id) ?? null;
    this.set({ cart: this.state.cart.filter((c) => c.id !== id) });
    return removed;
  }

  restoreCartItem(item: OrderItem) {
    this.set({ cart: [...this.state.cart, item] });
  }

  clearCart() {
    this.set({ cart: [] });
  }

  /* ---------- misc ---------- */

  joinWaitlist(feature: string) {
    if (this.state.waitlist.includes(feature)) return;
    this.set({ waitlist: [...this.state.waitlist, feature] });
  }

  resetDemo() {
    this.state = seedState();
    this.emit();
  }
}

export const store = new GlobexStore();

export function findShipmentByTracking(state: GlobexState, tracking: string): Shipment | undefined {
  const needle = tracking.trim().toUpperCase();
  return state.shipments.find((s) => s.trackingNumber.toUpperCase() === needle || s.id === tracking);
}

export function orderTotalUsdCents(order: ShopOrder): number {
  if (order.quote) {
    return order.quote.productUsdCents + order.quote.serviceFeeUsdCents + order.quote.freightUsdCents + order.quote.customsEstimateUsdCents;
  }
  return order.items.reduce((s, i) => s + i.unitPriceUsdCents * i.quantity, 0);
}

export function invoiceById(state: GlobexState, id: string): Invoice | undefined {
  return state.invoices.find((i) => i.id === id || i.invoiceNumber === id);
}

export { hoursAgo };