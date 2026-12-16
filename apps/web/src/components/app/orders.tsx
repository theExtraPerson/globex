"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Clock, Plus, Search, ShoppingBag, Truck } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { orderTotalUsdCents } from "@/lib/store";
import type { OrderStatus, ShopOrder } from "@/lib/contracts";
import { formatDateEAT } from "@/lib/utils";
import { ButtonLink } from "@/design-system/button";
import { Tabs } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { StatCard } from "@/design-system/stat";
import { StatusChip, type ChipTone } from "@/design-system/chip";
import { CurrencyAmount } from "@/design-system/price";
import { DataTable } from "@/design-system/table";
import { TaskHeader } from "@/components/shell/page-hero";

const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: ChipTone }> = {
  REQUESTED: { label: "Requested", tone: "info" },
  QUOTED: { label: "Quote ready", tone: "accent" },
  AWAITING_PAYMENT: { label: "Awaiting payment", tone: "warning" },
  PURCHASING: { label: "Purchasing", tone: "info" },
  SUPPLIER_TRACKING: { label: "Supplier tracking", tone: "info" },
  AT_WAREHOUSE: { label: "At warehouse", tone: "info" },
  SHIPPING: { label: "Shipping", tone: "info" },
  DELIVERED: { label: "Delivered", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

export function orderStatusChip(status: OrderStatus) {
  const m = ORDER_STATUS_META[status];
  return <StatusChip tone={m.tone}>{m.label}</StatusChip>;
}

const columns: ColumnDef<ShopOrder, unknown>[] = [
  {
    accessorKey: "orderNumber",
    header: "Reference",
    cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.orderNumber}</span>,
  },
  {
    id: "items",
    header: "Items",
    accessorFn: (o) => o.items.map((i) => i.name).join(", "),
    cell: ({ row }) => (
      <span className="block max-w-64">
        <span className="block truncate text-xs font-bold text-navy-900">{row.original.items.map((i) => i.name).join(", ")}</span>
        <span className="block text-xs text-steel-500">{row.original.items.reduce((s, i) => s + i.quantity, 0)} item(s) · {row.original.items[0]?.store}</span>
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => orderStatusChip(row.original.status),
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => <span className="tnum text-xs font-bold text-steel-500">{formatDateEAT(row.original.updatedAt)}</span>,
  },
  {
    id: "total",
    header: "Total",
    accessorFn: (o) => orderTotalUsdCents(o),
    cell: ({ row }) => <CurrencyAmount usdCents={orderTotalUsdCents(row.original)} size="sm" showEquivalent={false} />,
  },
];

export function OrdersClient() {
  const router = useRouter();
  const { orders } = useGlobex();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const open = orders.filter((o) => !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status));
  const delivered = orders.filter((o) => o.status === "DELIVERED");
  const actionNeeded = orders.filter((o) => o.status === "QUOTED" || o.status === "AWAITING_PAYMENT");

  const filtered = useMemo(() => {
    let list = orders;
    if (filter === "open") list = open;
    if (filter === "delivered") list = delivered;
    if (filter === "action") list = actionNeeded;
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((o) => (o.orderNumber + " " + o.items.map((i) => i.name + " " + i.store).join(" ")).toLowerCase().includes(q));
    return list;
  }, [orders, filter, query, open, delivered, actionNeeded]);

  return (
    <>
      <TaskHeader
        title="Shop for Me"
        highlight="Orders"
        subtitle="We buy from any store — you approve one clear quote"
        icon={<ShoppingBag />}
        action={<ButtonLink href="/app/orders/new"><Plus className="size-4" aria-hidden /> New Request</ButtonLink>}
      />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-3 gap-3">
          <StatCard icon={<Clock />} label="In progress" value={open.length} hue="blue" onClick={() => setFilter("open")} />
          <StatCard icon={<CheckCircle2 />} label="Delivered" value={delivered.length} hue="green" onClick={() => setFilter("delivered")} />
          <StatCard icon={<ShoppingBag />} label="Needs your action" value={actionNeeded.length} hue="orange" onClick={() => setFilter("action")} />
        </div>

        <Panel title="All requests" icon={<ShoppingBag className="size-4" aria-hidden />}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              tabs={[
                { id: "all", label: "All", count: orders.length },
                { id: "open", label: "In progress", count: open.length },
                { id: "action", label: "Action needed", count: actionNeeded.length },
                { id: "delivered", label: "Delivered", count: delivered.length },
              ]}
              active={filter}
              onChange={setFilter}
            />
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-steel-400" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reference or product…"
                aria-label="Search orders"
                className="h-10 w-full rounded-input border-2 border-steel-200 bg-white pr-3 pl-9 text-sm placeholder:text-steel-400 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="hidden md:block">
            <DataTable
              data={filtered}
              columns={columns}
              caption="Your shopping orders"
              emptyTitle="No requests match"
              emptyBody={query ? "Try a different search, or clear the filters." : "Send us a product link and we will buy it for you."}
              emptyAction={<ButtonLink href="/app/orders/new">Request a Purchase</ButtonLink>}
              onRowClick={(o) => router.push(`/app/orders/${o.id}`)}
              pageSize={8}
            />
          </div>

          <ul className="space-y-3 md:hidden">
            {filtered.length === 0 && (
              <li className="rounded-input border-2 border-dashed border-steel-200 p-6 text-center text-sm text-steel-500">
                No requests match. <Link href="/app/orders/new" className="font-bold text-brand-600">Start one</Link>.
              </li>
            )}
            {filtered.map((o) => (
              <li key={o.id}>
                <Link href={`/app/orders/${o.id}`} className="block rounded-input border border-steel-100 p-4 hover:border-brand-500/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tnum text-sm font-extrabold text-navy-900">{o.orderNumber}</span>
                    {orderStatusChip(o.status)}
                  </div>
                  <p className="mt-1 truncate text-xs text-steel-500">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1 text-xs font-bold text-steel-500"><Truck className="size-3.5" aria-hidden /> {o.items[0]?.store}</span>
                    <CurrencyAmount usdCents={orderTotalUsdCents(o)} size="sm" showEquivalent={false} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}