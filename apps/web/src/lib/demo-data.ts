import type {
  Address, AppNotification, Invoice, Payment, Shipment, ShopOrder, SupportTicket, User,
} from "./contracts";
import { daysFromNow, hoursAgo } from "./utils";

export const DEMO_CREDENTIALS = { email: "ebuya@globex.ug", password: "demo1234" };

export const seedUser: User = {
  id: "usr-ebuya",
  name: "Ebuya Arnold",
  email: DEMO_CREDENTIALS.email,
  phone: "+256756501376",
  customerId: "GLX2026001",
  verified: true,
  settings: {
    currency: "USD",
    language: "en",
    timezone: "Africa/Kampala",
    emailNotifications: true,
    smsNotifications: true,
    whatsappAlerts: false,
    promotions: false,
    twoFactor: true,
    dataSaver: false,
  },
};

const sender: Shipment["sender"] = {
  name: "Arnold Ebuya",
  phone: "+12025550148",
  email: "ebuya@globex.ug",
  addressLine: "4120 Commerce Way, Suite 8",
  city: "Washington, DC",
  countryCode: "US",
};

const receiver: Shipment["receiver"] = {
  name: "Ebuya Arnold",
  phone: "+256756501376",
  email: "ebuya@globex.ug",
  addressLine: "Haruna Towers, Opp Kakande Church, Makerere Kavule",
  city: "Kampala",
  countryCode: "UG",
};

export const seedShipments: Shipment[] = [
  {
    id: "shp-001",
    trackingNumber: "GLX-7K4M2Q9X",
    mode: "AIR",
    cargoType: "GENERAL",
    originCountry: "US",
    destinationCountry: "UG",
    cargoDescription: "Household items and personal effects",
    packages: [
      { id: "pkg-1", description: "Boxed household items", weightKg: 32, lengthCm: 60, widthCm: 40, heightCm: 40, declaredValueUsdCents: 60000 },
      { id: "pkg-2", description: "Clothing and shoes", weightKg: 18, lengthCm: 50, widthCm: 40, heightCm: 30, declaredValueUsdCents: 40000 },
    ],
    totalWeightKg: 50,
    sender,
    receiver,
    fulfilment: "HOME_DELIVERY",
    insurance: true,
    currentStage: "IN_TRANSIT",
    exception: null,
    events: [
      { stage: "BOOKING_RECEIVED", occurredAt: hoursAgo(96), note: "Booking confirmed and payment received." },
      { stage: "RECEIVED_AT_WAREHOUSE", occurredAt: hoursAgo(72), note: "2 packages received at the Washington DC warehouse." },
      { stage: "WEIGHED_AND_REGISTERED", occurredAt: hoursAgo(70), note: "Actual weight 50 kg. Chargeable weight 50 kg." },
      { stage: "SHIPMENT_PREPARED", occurredAt: hoursAgo(48), note: "Consolidated and labelled for air freight." },
      { stage: "DISPATCHED", occurredAt: hoursAgo(30), note: "Departed Washington DC (IAD) on flight GX-204." },
      { stage: "IN_TRANSIT", occurredAt: hoursAgo(2), note: "In transit via Entebbe (EBB). ETA on schedule." },
    ],
    documents: [
      { id: "doc-1", name: "cargo-front.jpg", kind: "photo", sizeKb: 842, uploadedAt: hoursAgo(95) },
      { id: "doc-2", name: "cargo-side.jpg", kind: "photo", sizeKb: 790, uploadedAt: hoursAgo(95) },
      { id: "doc-3", name: "commercial-invoice.pdf", kind: "invoice", sizeKb: 214, uploadedAt: hoursAgo(95) },
    ],
    eta: daysFromNow(4),
    createdAt: hoursAgo(96),
    totalUsdCents: 62000,
    paid: true,
    invoiceId: "inv-001",
    photo: "/assets/packages.jpg",
  },
  {
    id: "shp-002",
    trackingNumber: "GLX-3P8R5T2W",
    mode: "SEA",
    cargoType: "ELECTRONICS",
    originCountry: "US",
    destinationCountry: "UG",
    cargoDescription: "Refurbished laptops and accessories",
    packages: [
      { id: "pkg-3", description: "Laptops (6 units, padded)", weightKg: 24, lengthCm: 70, widthCm: 50, heightCm: 40, declaredValueUsdCents: 180000 },
    ],
    totalWeightKg: 24,
    sender,
    receiver,
    fulfilment: "WAREHOUSE_COLLECTION",
    insurance: true,
    currentStage: "DELIVERED",
    exception: null,
    events: [
      { stage: "BOOKING_RECEIVED", occurredAt: hoursAgo(24 * 42) },
      { stage: "RECEIVED_AT_WAREHOUSE", occurredAt: hoursAgo(24 * 38) },
      { stage: "WEIGHED_AND_REGISTERED", occurredAt: hoursAgo(24 * 37) },
      { stage: "SHIPMENT_PREPARED", occurredAt: hoursAgo(24 * 35) },
      { stage: "DISPATCHED", occurredAt: hoursAgo(24 * 33) },
      { stage: "IN_TRANSIT", occurredAt: hoursAgo(24 * 30) },
      { stage: "ARRIVED_IN_UGANDA", occurredAt: hoursAgo(24 * 6) },
      { stage: "CUSTOMS_CLEARANCE", occurredAt: hoursAgo(24 * 4) },
      { stage: "READY_FOR_HANDOVER", occurredAt: hoursAgo(24 * 2) },
      { stage: "DELIVERED", occurredAt: hoursAgo(20), note: "Collected at the Kampala warehouse. ID verified." },
    ],
    documents: [
      { id: "doc-4", name: "packing-list.pdf", kind: "document", sizeKb: 180, uploadedAt: hoursAgo(24 * 42) },
      { id: "doc-5", name: "cargo-photo.jpg", kind: "photo", sizeKb: 920, uploadedAt: hoursAgo(24 * 42) },
    ],
    eta: hoursAgo(20),
    createdAt: hoursAgo(24 * 42),
    totalUsdCents: 14520,
    paid: true,
    invoiceId: "inv-002",
    photo: "/assets/perfect_packaging.jpg",
  },
  {
    id: "shp-003",
    trackingNumber: "GLX-9W2H6N4B",
    mode: "AIR",
    cargoType: "FRAGILE",
    originCountry: "US",
    destinationCountry: "UG",
    cargoDescription: "Kitchen appliances (fragile)",
    packages: [
      { id: "pkg-4", description: "Blender and mixer, double-boxed", weightKg: 12, lengthCm: 45, widthCm: 45, heightCm: 50, declaredValueUsdCents: 35000 },
    ],
    totalWeightKg: 12,
    sender,
    receiver,
    fulfilment: "HOME_DELIVERY",
    insurance: false,
    currentStage: "CUSTOMS_CLEARANCE",
    exception: "HELD",
    exceptionReason: "Customs requested the original purchase invoice for valuation.",
    events: [
      { stage: "BOOKING_RECEIVED", occurredAt: hoursAgo(24 * 9) },
      { stage: "RECEIVED_AT_WAREHOUSE", occurredAt: hoursAgo(24 * 7) },
      { stage: "WEIGHED_AND_REGISTERED", occurredAt: hoursAgo(24 * 7 + 2) },
      { stage: "SHIPMENT_PREPARED", occurredAt: hoursAgo(24 * 6) },
      { stage: "DISPATCHED", occurredAt: hoursAgo(24 * 5) },
      { stage: "IN_TRANSIT", occurredAt: hoursAgo(24 * 4) },
      { stage: "ARRIVED_IN_UGANDA", occurredAt: hoursAgo(30) },
      { stage: "CUSTOMS_CLEARANCE", occurredAt: hoursAgo(26), note: "Held — invoice requested by URA." },
    ],
    documents: [
      { id: "doc-6", name: "cargo-photo.jpg", kind: "photo", sizeKb: 760, uploadedAt: hoursAgo(24 * 9) },
    ],
    eta: daysFromNow(6),
    createdAt: hoursAgo(24 * 9),
    totalUsdCents: 20800,
    paid: false,
    invoiceId: "inv-003",
    photo: "/assets/warehouse2.jpg",
  },
];

export const seedOrders: ShopOrder[] = [
  {
    id: "ord-001",
    orderNumber: "GSO-5T8R3W1A",
    items: [
      { id: "oi-1", name: "Wireless earbuds (black)", store: "Amazon", quantity: 1, unitPriceUsdCents: 7900, variant: "Colour: Black" },
      { id: "oi-2", name: "Smart watch, 44mm", store: "Amazon", quantity: 1, unitPriceUsdCents: 14900, variant: "Size: 44mm · Colour: Midnight" },
    ],
    status: "DELIVERED",
    createdAt: hoursAgo(24 * 21),
    updatedAt: hoursAgo(24 * 2),
    paid: true,
    shipmentId: "shp-002",
    quote: { productUsdCents: 22800, serviceFeeUsdCents: 1500, freightUsdCents: 4500, customsEstimateUsdCents: 4000, validUntil: hoursAgo(24 * 18) },
  },
  {
    id: "ord-002",
    orderNumber: "GSO-8J3K7M2C",
    items: [
      { id: "oi-3", name: "Running sneakers, size 42", store: "eBay", quantity: 1, unitPriceUsdCents: 11000, variant: "Size: 42 · Colour: White" },
    ],
    status: "PURCHASING",
    createdAt: hoursAgo(24 * 3),
    updatedAt: hoursAgo(5),
    paid: true,
    budgetUsdCents: 15000,
    notes: "White colourway preferred; substitute grey only with approval.",
    quote: { productUsdCents: 11000, serviceFeeUsdCents: 1500, freightUsdCents: 3500, customsEstimateUsdCents: 2000, validUntil: daysFromNow(1) },
  },
  {
    id: "ord-003",
    orderNumber: "GSO-2F6D9Q5E",
    items: [
      { id: "oi-4", name: "Stand mixer, 5L bowl", store: "Walmart", quantity: 1, unitPriceUsdCents: 24900, variant: "Colour: Silver" },
    ],
    status: "QUOTED",
    createdAt: hoursAgo(26),
    updatedAt: hoursAgo(8),
    paid: false,
    budgetUsdCents: 30000,
    quote: { productUsdCents: 24900, serviceFeeUsdCents: 1500, freightUsdCents: 8200, customsEstimateUsdCents: 4500, validUntil: daysFromNow(2) },
  },
];

export const seedInvoices: Invoice[] = [
  { id: "inv-001", invoiceNumber: "INV-2026-000121", description: "Shipment booking GLX-7K4M2Q9X (2 packages)", kind: "SHIPMENT", amountUsdCents: 62000, status: "PAID", issuedAt: hoursAgo(96), dueAt: hoursAgo(72), paidAt: hoursAgo(95), referenceId: "shp-001" },
  { id: "inv-002", invoiceNumber: "INV-2026-000104", description: "Shipment booking GLX-3P8R5T2W (1 package)", kind: "SHIPMENT", amountUsdCents: 14520, status: "PAID", issuedAt: hoursAgo(24 * 42), dueAt: hoursAgo(24 * 40), paidAt: hoursAgo(24 * 42), referenceId: "shp-002" },
  { id: "inv-003", invoiceNumber: "INV-2026-000132", description: "Shipment booking GLX-9W2H6N4B (1 package)", kind: "SHIPMENT", amountUsdCents: 20800, status: "DUE", issuedAt: hoursAgo(24 * 9), dueAt: daysFromNow(3), referenceId: "shp-003" },
  { id: "inv-004", invoiceNumber: "INV-2026-000118", description: "Shopping order GSO-5T8R3W1A (2 items)", kind: "ORDER", amountUsdCents: 32800, status: "PAID", issuedAt: hoursAgo(24 * 20), dueAt: hoursAgo(24 * 19), paidAt: hoursAgo(24 * 20), referenceId: "ord-001" },
  { id: "inv-005", invoiceNumber: "INV-2026-000129", description: "Shopping order GSO-8J3K7M2C (1 item)", kind: "ORDER", amountUsdCents: 18000, status: "PAID", issuedAt: hoursAgo(24 * 3), dueAt: hoursAgo(24 * 2), paidAt: hoursAgo(24 * 3), referenceId: "ord-002" },
];

export const seedPayments: Payment[] = [
  { id: "pay-001", transactionId: "PAY-GLX-2026-0121", description: "Shipment booking GLX-7K4M2Q9X", amountUsdCents: 62000, method: "CARD", status: "SUCCESS", createdAt: hoursAgo(95), invoiceId: "inv-001" },
  { id: "pay-002", transactionId: "PAY-GLX-2026-0118", description: "Shopping order GSO-5T8R3W1A", amountUsdCents: 32800, method: "MOBILE_MONEY", status: "SUCCESS", createdAt: hoursAgo(24 * 20), invoiceId: "inv-004" },
  { id: "pay-003", transactionId: "PAY-GLX-2026-0129", description: "Shopping order GSO-8J3K7M2C", amountUsdCents: 18000, method: "MOBILE_MONEY", status: "SUCCESS", createdAt: hoursAgo(24 * 3), invoiceId: "inv-005" },
  { id: "pay-004", transactionId: "PAY-GLX-2026-0104", description: "Shipment booking GLX-3P8R5T2W", amountUsdCents: 14520, method: "BANK_TRANSFER", status: "SUCCESS", createdAt: hoursAgo(24 * 42), invoiceId: "inv-002" },
];

export const seedAddresses: Address[] = [
  { id: "addr-1", label: "Home", recipient: "Ebuya Arnold", phone: "+256756501376", line: "Haruna Towers, Opp Kakande Church, Makerere Kavule", city: "Kampala", countryCode: "UG", isDefault: true },
  { id: "addr-2", label: "Office", recipient: "Ebuya Arnold", phone: "+256777050864", line: "Plot 14, Kampala Road, Suite 3B", city: "Kampala", countryCode: "UG", isDefault: false },
];

export const seedNotifications: AppNotification[] = [
  { id: "ntf-1", category: "SHIPMENT", title: "Shipment update: GLX-7K4M2Q9X", body: "Your shipment is in transit via Entebbe. ETA on schedule.", createdAt: hoursAgo(2), read: false, link: "/app/shipments/shp-001" },
  { id: "ntf-2", category: "SHIPMENT", title: "Action needed: GLX-9W2H6N4B held at customs", body: "URA requested the original purchase invoice. Upload it to release your shipment.", createdAt: hoursAgo(26), read: false, link: "/app/shipments/shp-003" },
  { id: "ntf-3", category: "ORDER", title: "Quote ready: GSO-2F6D9Q5E", body: "Your stand mixer request has been quoted. Review and approve within 48 hours.", createdAt: hoursAgo(8), read: false, link: "/app/orders/ord-003" },
  { id: "ntf-4", category: "PAYMENT", title: "Payment received", body: "UGX 68,400 received for shopping order GSO-8J3K7M2C. Thank you.", createdAt: hoursAgo(24 * 3), read: true, link: "/app/payments" },
  { id: "ntf-5", category: "ANNOUNCEMENT", title: "Holiday shipping schedule", body: "December consolidation sailings run weekly until 20 Dec. Book early for Christmas delivery.", createdAt: hoursAgo(30), read: true },
  { id: "ntf-6", category: "SHIPMENT", title: "Shipment delivered: GLX-3P8R5T2W", body: "Collected at the Kampala warehouse. Proof of collection is available on the shipment page.", createdAt: hoursAgo(20), read: true, link: "/app/shipments/shp-002" },
];

export const seedTickets: SupportTicket[] = [
  {
    id: "tkt-1", ticketNumber: "TKT-4H8K2M", subject: "Invoice needed for customs clearance", category: "Shipments", status: "IN_PROGRESS", createdAt: hoursAgo(24), shipmentId: "shp-003",
    messages: [
      { id: "m-1", author: "customer", body: "Customs is holding my shipment GLX-9W2H6N4B and asking for the original invoice. Where do I upload it?", createdAt: hoursAgo(24) },
      { id: "m-2", author: "agent", body: "Hello Ebuya — open the shipment page and use “Upload document” under Documents. We will forward it to URA within 24 hours and update you here.", createdAt: hoursAgo(20) },
    ],
  },
  {
    id: "tkt-2", ticketNumber: "TKT-7Q3N9P", subject: "Change delivery address for GLX-7K4M2Q9X", category: "Shipments", status: "RESOLVED", createdAt: hoursAgo(24 * 5), shipmentId: "shp-001",
    messages: [
      { id: "m-3", author: "customer", body: "Please deliver to my office on Kampala Road instead of home.", createdAt: hoursAgo(24 * 5) },
      { id: "m-4", author: "agent", body: "Done — the delivery address is updated to Plot 14, Kampala Road. No extra fee applies within Kampala.", createdAt: hoursAgo(24 * 5 + 3) },
    ],
  },
  {
    id: "tkt-3", ticketNumber: "TKT-2W6R4T", subject: "Duplicate charge on mobile money", category: "Payments", status: "RESOLVED", createdAt: hoursAgo(24 * 12),
    messages: [
      { id: "m-5", author: "customer", body: "I was prompted twice for order GSO-5T8R3W1A but only one payment should have gone through.", createdAt: hoursAgo(24 * 12) },
      { id: "m-6", author: "agent", body: "Confirmed — only one charge settled. The second prompt timed out and was voided. Nothing further is owed.", createdAt: hoursAgo(24 * 11) },
    ],
  },
];

export const DEMO_TRACKING_NUMBER = "GLX-7K4M2Q9X";