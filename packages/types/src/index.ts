/**
 * Cross-application TypeScript types shared by web, admin and api.
 * Domain entities live in @globex/contracts; this package holds the
 * identity/RBAC and transport shapes every surface agrees on.
 * Mirrors backend/api/prisma/schema.prisma (enum UserRole).
 */

export type UserRole = "CUSTOMER" | "DISPATCHER" | "ADMIN" | "CARRIER" | "SUPPORT";

/** Roles allowed into the admin console (apps/admin). */
export const STAFF_ROLES: UserRole[] = ["DISPATCHER", "ADMIN", "SUPPORT"];

export function isStaffRole(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}

/** Session identity as issued by the NestJS auth module. */
export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
}

/** Standard API error envelope (Problem-json style) returned by NestJS. */
export interface ApiProblem {
  statusCode: number;
  message: string | string[];
  error?: string;
  requestId?: string;
}

/** Paginated list envelope used by admin-wide endpoints. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type SortDirection = "asc" | "desc";

export interface ListQuery {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: SortDirection;
  search?: string;
}