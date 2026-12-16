/**
 * Demo mode is the offline experience backed by the local seeded store
 * (src/lib/admin-store.ts). In production builds it is OFF by default and
 * can only be enabled explicitly via NEXT_PUBLIC_DEMO_MODE=true.
 */
export function demoModeAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}