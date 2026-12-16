"use client";

import Link from "next/link";
import {
  ArrowRight, Bell, CheckCircle2, CreditCard, Headphones, Package, Plus,
  ShoppingBag, Truck, Wallet,
} from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { orderTotalUsdCents } from "@/lib/store";
import { countryFlag, countryName } from "@/lib/contracts";
import { formatDateEAT, timeAgo } from "@/lib/utils";
import { ButtonLink } from "@/design-system/button";
import { EmptyState } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { StatCard } from "@/design-system/stat";
import { shipmentStatusChip } from "@/design-system/chip";
import { MiniTimeline } from "@/design-system/timeline";
import { CurrencyAmount } from "@/design-system/price";
import { TaskHeader } from "@/components/shell/page-hero";

const quickActions = [
  { href: "/app/shipments/new", icon: Package, label: "Book a Shipment", sub: "Air or sea, instant quote" },
  { href: "/app/orders/new", icon: ShoppingBag, label: "Request a Purchase", sub: "We buy from any store" },
  { href: "/track", icon: Truck, label: "Track a Shipment", sub: "Live 10-stage timeline" },
  { href: "/app/payments", icon: CreditCard, label: "Pay an Invoice", sub: "Card · MoMo · bank" },
];

export function DashboardClient() {
  const { user, shipments, orders, invoices, notifications } = useGlobex();
  if (!user) return null;

  const active = shipments.filter((s) => s.currentStage !== "DELIVERED");
  const delivered = shipments.filter((s) => s.currentStage === "DELIVERED");
  const openOrders = orders.filter((o) => !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status));
  const due = invoices.filter((i) => i.status === "DUE" || i.status === "OVERDUE");
  const dueTotal = due.reduce((s, i) => s + i.amountUsdCents, 0);
  const recent = notifications.slice(0, 5);
  const exceptions = active.filter((s) => s.exception);

  return (
    <>
      <TaskHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        subtitle={`Customer ID ${user.customerId} · ${user.verified ? "Verified account" : "Verify your phone to unlock pay-later"}`}
        icon={<Truck />}
        action={<ButtonLink href="/app/shipments/new"><Plus className="size-4" aria-hidden /> New Booking</ButtonLink>}
      />

      <div className="space-y-6 px-4 py-6 sm:px-6">
        {/* Stat tiles */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={<Truck />} label="Active shipments" value={active.length} sub={exceptions.length ? `${exceptions.length} needs attention` : "All on schedule"} hue="blue" href="/app/shipments" />
          <StatCard icon={<CheckCircle2 />} label="Delivered" value={delivered.length} sub="All time" hue="green" href="/app/shipments" />
          <StatCard icon={<ShoppingBag />} label="Open shopping orders" value={openOrders.length} sub={`${orders.length} total requests`} hue="purple" href="/app/orders" />
          <StatCard
            icon={<Wallet />}
            label="Outstanding balance"
            value={dueTotal}
            format={(n) => (user.settings.currency === "USD" ? `$${(n / 100).toFixed(0)}` : `UGX ${Math.round((n / 100) * 3800).toLocaleString()}`)}
            sub={due.length ? `${due.length} invoice${due.length > 1 ? "s" : ""} due` : "Nothing due"}
            hue="orange"
            href="/app/payments"
          />
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quickActions.map((a) => (
            <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-card bg-white p-4 shadow-1 transition-transform hover:-translate-y-0.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-sea-100 text-sea-500 group-hover:bg-brand-100 group-hover:text-brand-600">
                <a.icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-extrabold text-navy-900">{a.label}</span>
                <span className="block truncate text-xs text-steel-500">{a.sub}</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {/* Active shipments */}
            <Panel
              title="Active shipments"
              icon={<Truck className="size-4" aria-hidden />}
              action={<Link href="/app/shipments" className="text-xs font-bold text-brand-500 hover:underline">View all</Link>}
            >
              {active.length === 0 ? (
                <EmptyState
                  icon={<Package className="size-7" aria-hidden />}
                  title="No active shipments"
                  body="Book your first shipment and follow it live through all 10 stages."
                  action={<ButtonLink href="/app/shipments/new">Book a Shipment</ButtonLink>}
                />
              ) : (
                <ul className="space-y-3">
                  {active.slice(0, 3).map((s) => (
                    <li key={s.id}>
                      <Link href={`/app/shipments/${s.id}`} className="block rounded-input border border-steel-100 p-4 transition-colors hover:border-brand-500/50 hover:bg-brand-50/40">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="tnum text-sm font-extrabold text-navy-900">{s.trackingNumber}</span>
                          {shipmentStatusChip(s.currentStage, s.exception, s.mode)}
                        </div>
                        <p className="mt-1 truncate text-xs text-steel-500">
                          {countryFlag(s.originCountry)} {countryName(s.originCountry)} → {countryFlag(s.destinationCountry)} {countryName(s.destinationCountry)} · {s.cargoDescription}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <MiniTimeline stage={s.currentStage} />
                          <span className="shrink-0 text-xs font-bold text-steel-500">ETA {formatDateEAT(s.eta)}</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {/* Shopping orders */}
            <Panel
              title="Shopping orders"
              icon={<ShoppingBag className="size-4" aria-hidden />}
              action={<Link href="/app/orders" className="text-xs font-bold text-brand-500 hover:underline">View all</Link>}
            >
              {orders.length === 0 ? (
                <EmptyState
                  icon={<ShoppingBag className="size-7" aria-hidden />}
                  title="No purchase requests yet"
                  body="Send us a product link and we will buy it for you — one clear quote."
                  action={<ButtonLink href="/app/orders/new">Request a Purchase</ButtonLink>}
                />
              ) : (
                <ul className="divide-y divide-steel-100">
                  {orders.slice(0, 3).map((o) => (
                    <li key={o.id}>
                      <Link href={`/app/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-sea-100/30">
                        <span className="min-w-0">
                          <span className="tnum block text-sm font-extrabold text-navy-900">{o.orderNumber}</span>
                          <span className="block truncate text-xs text-steel-500">{o.items.map((i) => i.name).join(", ")}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3">
                          <CurrencyAmount usdCents={orderTotalUsdCents(o)} size="sm" showEquivalent={false} />
                          <ArrowRight className="size-4 text-steel-400" aria-hidden />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <div className="space-y-6">
            {/* Recent activity */}
            <Panel
              title="Recent activity"
              icon={<Bell className="size-4" aria-hidden />}
              action={<Link href="/app/notifications" className="text-xs font-bold text-brand-500 hover:underline">All</Link>}
            >
              {recent.length === 0 ? (
                <p className="py-4 text-sm text-steel-500">No activity yet.</p>
              ) : (
                <ul className="space-y-3">
                  {recent.map((n) => (
                    <li key={n.id} className="flex gap-3">
                      <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.read ? "bg-steel-200" : "bg-brand-500"}`} aria-hidden />
                      <div className="min-w-0">
                        {n.link ? (
                          <Link href={n.link} className="block text-sm font-bold text-navy-900 hover:text-brand-600">{n.title}</Link>
                        ) : (
                          <p className="text-sm font-bold text-navy-900">{n.title}</p>
                        )}
                        <p className="text-xs text-steel-500">{timeAgo(n.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            {/* Support card */}
            <div className="navy-panel rounded-card p-6 text-white shadow-2">
              <Headphones className="size-7 text-brand-500" aria-hidden />
              <h2 className="mt-3 text-lg font-extrabold">Need a hand?</h2>
              <p className="mt-1 text-sm text-white/80">Our Kampala desk replies within 4 business hours, 8AM–8PM EAT.</p>
              <div className="mt-4 flex flex-col gap-2">
                <ButtonLink href="/app/support/new" className="w-full">Open a Ticket</ButtonLink>
                <a href="tel:+256700000000" className="text-center text-sm font-bold text-white/90 underline-offset-2 hover:underline">
                  Call +256 700 000000
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}