import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export const USD_TO_UGX = 3800;
export const FX_AS_OF = "12 Dec 2026, 09:00 EAT";

export type Currency = "USD" | "UGX";

/** Money is stored as integer minor units (cents). UGX has no subunit in practice; we store whole shillings. */
export function formatMoney(minor: number, currency: Currency): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(minor / 100);
  }
  return `UGX ${new Intl.NumberFormat("en-UG").format(minor)}`;
}

export function convertMinor(usdCents: number, currency: Currency): number {
  return currency === "USD" ? usdCents : Math.round((usdCents / 100) * USD_TO_UGX);
}

export function formatWeight(kg: number): string {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(kg)} kg`;
}

export function formatDateEAT(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Kampala",
  }).format(new Date(iso));
}

export function formatDateTimeEAT(iso: string): string {
  return (
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Africa/Kampala",
    }).format(new Date(iso)) + " EAT"
  );
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return formatDateEAT(iso);
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomRef(prefix: "GLX" | "GSO" | "TKT"): string {
  let body = "";
  for (let i = 0; i < 7; i++) {
    body += REF_ALPHABET[Math.floor(Math.random() * REF_ALPHABET.length)];
  }
  return `${prefix}-${body}`;
}

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString();
}

export function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600000).toISOString();
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}