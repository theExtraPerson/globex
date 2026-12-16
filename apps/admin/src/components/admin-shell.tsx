"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3, Headphones, LayoutDashboard, LogOut, Menu, Package, Settings, ShieldCheck,
  ShoppingBag, Truck, Users, Wallet, X,
} from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import { adminStore } from "@/lib/admin-store";
import { isStaffRole, type UserRole } from "@globex/types";
import { Avatar } from "@globex/ui";
import { DemoBanner } from "./demo-banner";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; roles?: UserRole[] }[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/shipments", label: "Shipments", icon: Truck },
  { href: "/orders", label: "Shop for Me", icon: ShoppingBag },
  { href: "/payments", label: "Payments", icon: Wallet },
  { href: "/users", label: "Users & roles", icon: Users, roles: ["ADMIN"] },
  { href: "/analytics", label: "Analytics", icon: BarChart3, roles: ["ADMIN"] },
  { href: "/support", label: "Support desk", icon: Headphones },
  { href: "/settings", label: "Settings", icon: Settings },
];

const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "Administrator",
  DISPATCHER: "Dispatcher",
  SUPPORT: "Support agent",
  CARRIER: "Carrier",
  CUSTOMER: "Customer",
};

export function AdminShell({ children }: { children: ReactNode }) {
  const { session } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const mounted = typeof window !== "undefined";

  useEffect(() => {
    if (mounted && !session) router.replace("/login");
  }, [session, mounted, router]);

  if (!session) return null;
  if (!isStaffRole(session.role)) {
    return (
      <main id="main" className="flex min-h-screen items-center justify-center bg-mist p-4">
        <div className="w-full max-w-md rounded-card bg-white p-8 text-center shadow-2">
          <ShieldCheck className="mx-auto size-10 text-danger-600" aria-hidden />
          <h1 className="mt-3 text-lg font-extrabold text-navy-900">No console access</h1>
          <p className="mt-1 text-sm text-steel-500">
            Your account ({ROLE_LABEL[session.role]}) is not a staff role. Contact an administrator.
          </p>
          <button
            type="button"
            onClick={() => adminStore.logout()}
            className="mt-4 text-sm font-bold text-brand-600 hover:underline"
          >
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const nav = NAV.filter((n) => !n.roles || n.roles.includes(session.role));

  return (
    <div className="flex min-h-screen bg-mist">
      <DemoBanner />
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-navy-900 text-white lg:flex">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-5">
          <span className="flex size-9 items-center justify-center rounded-input bg-brand-500 text-sm font-extrabold text-white">
            GX
          </span>
          <div>
            <p className="text-sm font-extrabold leading-tight">Globex Ops</p>
            <p className="text-[11px] text-white/60">Operations console</p>
          </div>
        </div>
        <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-3">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-input px-3 py-2.5 text-sm font-bold transition-colors ${
                  active ? "bg-brand-500 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="size-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={session.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{session.name}</p>
              <p className="truncate text-[11px] text-white/60">{ROLE_LABEL[session.role]}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => adminStore.logout()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-input border border-white/20 px-3 py-2 text-xs font-bold text-white/80 hover:bg-white/10"
          >
            <LogOut className="size-3.5" aria-hidden /> Sign out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="min-w-0 flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-steel-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex size-10 items-center justify-center rounded-input border border-steel-200 text-navy-900 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <p className="text-sm font-extrabold text-navy-900 lg:hidden">Globex Ops</p>
            <p className="hidden text-sm text-steel-500 lg:block">
              Signed in as <span className="font-bold text-navy-900">{session.name}</span> · {ROLE_LABEL[session.role]}
            </p>
          </div>
          <a href="http://localhost:3100" target="_blank" rel="noreferrer" className="hidden items-center gap-2 text-xs font-bold text-brand-600 hover:underline sm:flex">
            <Package className="size-4" aria-hidden /> Customer app ↗
          </a>
        </header>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-navy-950/50" onClick={() => setMenuOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-64 bg-navy-900 p-4 text-white">
              <div className="flex items-center justify-between">
                <p className="text-sm font-extrabold">Globex Ops</p>
                <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close" className="rounded-input p-2 hover:bg-white/10">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <nav aria-label="Admin" className="mt-4 space-y-1">
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-input px-3 py-2.5 text-sm font-bold ${
                      pathname === item.href ? "bg-brand-500 text-white" : "text-white/75 hover:bg-white/10"
                    }`}
                  >
                    <item.icon className="size-4" aria-hidden /> {item.label}
                  </Link>
                ))}
              </nav>
              <button type="button" onClick={() => adminStore.logout()} className="mt-6 flex w-full items-center justify-center gap-2 rounded-input border border-white/20 px-3 py-2 text-xs font-bold text-white/80">
                <LogOut className="size-3.5" aria-hidden /> Sign out
              </button>
            </div>
          </div>
        )}

        <main id="main" className="min-h-[calc(100vh-57px)]">{children}</main>
      </div>
    </div>
  );
}