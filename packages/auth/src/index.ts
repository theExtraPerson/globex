/**
 * Shared auth contracts and helpers for web, admin and the BFF layer.
 * NestJS remains the sole authority for issuing/validating tokens;
 * this package only standardises how frontends carry and read them.
 */
import type { SessionUser, UserRole } from "@globex/types";

/** Shape of the JWT payload issued by the NestJS auth module. */
export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export const ACCESS_TOKEN_HEADER = "authorization";
export const REQUEST_ID_HEADER = "x-request-id";

export function bearer(token: string): string {
  return `Bearer ${token}`;
}

/** Decode a JWT payload WITHOUT verifying it — for UI hints only. Never trust this for authorization. */
export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(payload: JwtPayload, skewSeconds = 30): boolean {
  if (!payload.exp) return false;
  return Date.now() / 1000 > payload.exp - skewSeconds;
}

/** Route-guard convention: staff consoles require one of these roles. */
export function canAccessAdmin(user: Pick<SessionUser, "role" | "active"> | null): boolean {
  return !!user && user.active && (user.role === "ADMIN" || user.role === "DISPATCHER" || user.role === "SUPPORT");
}

/** Storage keys — one convention across apps (legacy keys kept for migration). */
export const STORAGE_KEYS = {
  webSession: "globex-web-session",
  adminSession: "globex-admin-session",
  legacyCustomer: "auth-store",
  legacyAdmin: "adminUser",
} as const;