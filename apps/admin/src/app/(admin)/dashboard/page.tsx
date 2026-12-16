"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlertTriangle, ArrowRight, CreditCard, Package, ShoppingBag, Truck, Users, Wallet,
} from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import { countryFlag, countryName } from "@globex/contracts";
import { orderTotalUsdCents } from "@/lib/orders";
import { formatMoney } from "@globex/shared";
import { ButtonLink } from "@globex/ui";
import { Panel } from "@globex/ui";
import { StatCard } from "@globex/ui";
import { shipmentStatusChip } from "@globex/ui";
import { CurrencyAmount } from "@globex/ui";
import { TaskHeader } from "../task-header";

export default function DashboardPage() {
  const { session, shipments, orders, users, payments, invoices, tickets } = useAdmin();
  if (!session) return null;

  const active = shipments.filter((s) => s.currentStage !== "DELIVERED");
  const openTickets = tickets.filter((t) => t.status !== "RESOLVED");
  const due = invoices.filter((i) => i.status === "DUE" || i.status === "OVERDUE");
  const revenue = payments.filter((p) => p.status === "SUCCESS").reduce((s, p) => s + p.amountUsdCents, 0);
  const customers = users.filter((u) => u.role === "CUSTOMER");

  const stageCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of shipments) map.set(s.currentStage, (map.get(s.currentStage) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [shipments]);

  return (
    <>
      <TaskHeader title="Operations" highlight="Dashboard" subtitle={`Overview for ${session.name} · role ${session.role}`} />
      <div className="space-y-6 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={<Truck />} label="Active shipments" value={active.length} sub={`${shipments.length} total`} hue="blue" href="/shipments" />
          <StatCard icon={<ShoppingBag />} label="Shop orders open" value={orders.filter((o) => !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status)).length} sub={`${orders.length} all time`} hue="purple" href="/orders" />
          <StatCard
            icon={<Wallet />}
            label="Collected revenue"
            value={revenue}
            format={(n) => formatMoney(n, "USD")}
            sub={`${due.length} invoice${due.length > 1 ? "s" : ""} due`}
            hue="green"
            href="/payments"
          />
          <StatCard icon={<Users />} label="Customers" value={customers.length} sub={`${openTickets.length} open ticket${openTickets.length > 1 ? "s" : ""}`} hue="orange" href="/support" />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Panel title="Shipments by stage" icon={<Package className="size-4" aria-hidden />} action={<Link href="/shipments" className="text-xs font-bold text-brand-500 hover:underline">Manage</Link>}>
              {stageCounts.length === 0 ? (
                <p className="py-4 text-sm text-steel-500">No shipments yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {stageCounts.map(([stage, count]) => {
                    const max = stageCounts[0]?.[1] ?? 1;
                    return (
                      <div key={stage} className="flex items-center gap-3">
                        <span className="w-44 shrink-0 truncate text-xs font-bold text-navy-900">{stage.replaceAll("_", " ").toLowerCase()}</span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-steel-100">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${(count / max) * 100}%` }} />
                        </div>
                        <span className="tnum w-6 text-right text-xs font-extrabold text-steel-500">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </Panel>

            <Panel
              title="Active shipments"
              icon={<Truck className="size-4" aria-hidden />}
              action={<Link href="/shipments" className="text-xs font-bold text-brand-500 hover:underline">View all</Link>}
            >
              <ul className="divide-y divide-steel-100">
                {active.slice(0, 5).map((s) => (
                  <li key={s.id}>
                    <Link href={`/shipments/${s.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-sea-100/30">
                      <span className="min-w-0">
                        <span className="tnum block text-sm font-extrabold text-navy-900">{s.trackingNumber}</span>
                        <span className="block truncate text-xs text-steel-500">
                          {countryFlag(s.originCountry)} {countryName(s.originCountry)} → {countryFlag(s.destinationCountry)} {countryName(s.destinationCountry)} · {s.cargoDescription}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        {shipmentStatusChip(s.currentStage, s.exception, s.mode)}
                        <ArrowRight className="hidden size-4 text-steel-400 sm:block" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel
              title="Needs attention"
              icon={<AlertTriangle className="size-4" aria-hidden />}
              action={<Link href="/support" className="text-xs font-bold text-brand-500 hover:underline">Support desk</Link>}
            >
              <ul className="space-y-3">
                {shipments.filter((s) => s.exception).map((s) => (
                  <li key={s.id} className="rounded-input border border-warning-100 bg-warning-100/40 p-3">
                    <Link href={`/shipments/${s.id}`} className="block">
                      <span className="tnum text-xs font-extrabold text-navy-900">{s.trackingNumber}</span>
                      <span className="mt-0.5 block text-xs text-steel-500">{s.exceptionReason ?? s.exception}</span>
                    </Link>
                  </li>
                ))}
                {orders.filter((o) => o.status === "QUOTED" || o.status === "REQUESTED").map((o) => (
                  <li key={o.id} className="rounded-input border border-warning-100 bg-warning-100/40 p-3">
                    <Link href={`/orders/${o.id}`} className="block">
                      <span className="tnum text-xs font-extrabold text-navy-900">{o.orderNumber} · {o.status.toLowerCase()}</span>
                      <span className="mt-0.5 block truncate text-xs text-steel-500">{o.items.map((i) => i.name).join(", ")}</span>
                    </Link>
                  </li>
                ))}
                {openTickets.length === 0 && shipments.every((s) => !s.exception) && (
                  <li className="py-2 text-xs text-steel-500">Nothing queued. Nice and quiet.</li>
                )}
              </ul>
            </Panel>

            <div className="navy-panel rounded-card p-6 text-white shadow-2">
              <CreditCard className="size-6 text-brand-500" aria-hidden />
              <h2 className="mt-3 text-base font-extrabold">Unpaid customer balances</h2>
              <p className="mt-1 text-sm text-white/80">{due.length ? `${due.length} invoice${due.length > 1 ? "s" : ""} outstanding:` : "All invoices settled."}</p>
              <div className="mt-3 space-y-2">
                {due.slice(0, 3).map((i) => (
                  <div key={i.id} className="flex items-center justify-between rounded-input bg-white/10 px-3 py-2">
                    <span className="tnum text-xs font-bold">{i.invoiceNumber}</span>
                    <CurrencyAmount usdCents={i.amountUsdCents} size="sm" showEquivalent={false} />
                  </div>
                ))}
              </div>
              <ButtonLink href="/payments" variant="secondary" className="mt-4 w-full bg-white/10 hover:bg-white/20">
                Payments console
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}