"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, CreditCard, Headphones, Home, LayoutDashboard, LogOut, MapPin, Package,
  Settings, ShoppingBag, ShoppingCart, Truck, User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrency, useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { Avatar } from "@/design-system/panel";
import { Skeleton } from "@/design-system/feedback";
import { CompactFooter } from "./marketing-footer";
import { DemoBanner } from "./demo-banner";

const nav = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/shipments", label: "My Shipments", icon: Truck },
  { href: "/app/orders", label: "Shopping Orders", icon: ShoppingBag },
  { href: "/app/payments", label: "Payments & Invoices", icon: CreditCard },
  { href: "/app/addresses", label: "My Addresses", icon: MapPin },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/support", label: "Support Tickets", icon: Headphones },
  { href: "/app/settings", label: "Account Settings", icon: Settings },
];

const tabs = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/track", label: "Track", icon: MapPin },
  { href: "/app/shipments/new", label: "Book", icon: Package },
  { href: "/app/orders", label: "Shop", icon: ShoppingCart },
  { href: "/app/settings", label: "Account", icon: UserIcon },
];

export function CurrencySwitch({ className }: { className?: string }) {
  const currency = useCurrency();
  return (
    <div role="group" aria-label="Display currency" className={cn("flex rounded-full border-2 border-steel-200 bg-white p-0.5", className)}>
      {(["USD", "UGX"] as const).map((c) => (
        <button
          key={c}
          onClick={() => store.updateSettings({ currency: c })}
          aria-pressed={currency === c}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors",
            currency === c ? "bg-navy-900 text-white" : "text-steel-500 hover:text-navy-900",
          )}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, notifications } = useGlobex();
  const pathname = usePathname();
  const router = useRouter();
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (user === null) {
      const t = window.setTimeout(() => router.replace(`/login?next=${encodeURIComponent(pathname)}`), 350);
      return () => window.clearTimeout(t);
    }
  }, [user, router, pathname]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <div className="w-full max-w-sm space-y-3 px-6">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <p className="text-center text-xs font-semibold text-steel-500">Checking your session…</p>
        </div>
      </div>
    );
  }

  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <DemoBanner />
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-steel-100 bg-white shadow-1">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2" aria-label="Globex home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/globex_logo.jpg" alt="" className="size-8 rounded-full object-cover" />
            <span className="text-lg font-extrabold">
              <span className="text-navy-900">Glob</span>
              <span className="text-brand-500">Ex</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <CurrencySwitch />
            <Link
              href="/app/notifications"
              aria-label={`Notifications, ${unread} unread`}
              className="relative flex size-9 items-center justify-center rounded-input text-navy-900 hover:bg-sea-100"
            >
              <Bell className="size-5" aria-hidden />
              {unread > 0 && (
                <span className="tnum absolute -top-0.5 -right-0.5 flex size-4.5 items-center justify-center rounded-full bg-danger-600 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </Link>
            <Link href="/app/settings" className="flex items-center gap-2" aria-label="Account settings">
              <Avatar name={user.name} size="sm" />
              <span className="hidden text-sm font-bold text-navy-900 sm:block">{user.name.split(" ")[0]}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1400px] flex-1">
        {/* Desktop sidebar */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 flex-col border-r border-steel-100 bg-white lg:flex">
          <div className="flex items-center gap-3 border-b border-steel-100 px-4 py-4">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-navy-900">{user.name}</p>
              <p className="tnum truncate text-[11px] text-steel-500">ID: {user.customerId}</p>
              {user.verified ? (
                <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-success-100 px-2 py-0.5 text-[10px] font-bold text-success-600">✓ Verified</span>
              ) : (
                <Link href="/verify" className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-warning-100 px-2 py-0.5 text-[10px] font-bold text-warning-600">
                  Verify phone
                </Link>
              )}
            </div>
          </div>
          <nav aria-label="Account" className="flex-1 space-y-0.5 overflow-y-auto p-3">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-input px-3 py-2.5 text-sm font-bold transition-colors",
                  isActive(item.href) ? "brand-gradient text-white shadow-1" : "text-navy-900 hover:bg-sea-100",
                )}
              >
                <item.icon className="size-4.5 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.href === "/app/notifications" && unread > 0 && (
                  <span className="tnum flex size-5 items-center justify-center rounded-full bg-danger-600 text-[10px] font-bold text-white">{unread}</span>
                )}
              </Link>
            ))}
          </nav>
          <div className="border-t border-steel-100 p-3">
            <button
              onClick={() => {
                store.logout();
                router.push("/");
              }}
              className="flex w-full items-center gap-3 rounded-input px-3 py-2.5 text-sm font-bold text-danger-600 hover:bg-danger-100"
            >
              <LogOut className="size-4.5" aria-hidden /> Log Out
            </button>
          </div>
        </aside>

        {/* Content */}
        <main id="main" className="min-w-0 flex-1 pb-20 lg:pb-0">
          {children}
          <CompactFooter />
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-steel-100 bg-white shadow-3 lg:hidden">
        <div className="grid grid-cols-5">
          {tabs.map((tab) => {
            const active = tab.href === "/app" ? pathname === "/app" : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-bold",
                  active ? "text-brand-600" : "text-steel-500",
                )}
              >
                <tab.icon className={cn("size-5", active && "drop-shadow")} aria-hidden />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}