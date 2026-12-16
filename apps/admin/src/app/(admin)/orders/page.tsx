"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { ShoppingBag } from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import { orderTotalUsdCents } from "@/lib/orders";
import type { OrderStatus, ShopOrder } from "@globex/contracts";
import { DataTable, Panel, Tabs, CurrencyAmount, StatusChip, type ChipTone } from "@globex/ui";
import { TaskHeader } from "../task-header";

const ORDER_META: Record<OrderStatus, { label: string; tone: ChipTone }> = {
  REQUESTED: { label: "Requested", tone: "info" },
  QUOTED: { label: "Quoted", tone: "warning" },
  AWAITING_PAYMENT: { label: "Awaiting payment", tone: "warning" },
  PURCHASING: { label: "Purchasing", tone: "info" },
  SUPPLIER_TRACKING: { label: "Supplier tracking", tone: "info" },
  AT_WAREHOUSE: { label: "At warehouse", tone: "info" },
  SHIPPING: { label: "Shipping", tone: "accent" },
  DELIVERED: { label: "Delivered", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "danger" },
};

const columns: ColumnDef<ShopOrder, unknown>[] = [
  {
    accessorKey: "orderNumber",
    header: "Order",
    cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.orderNumber}</span>,
  },
  {
    id: "items",
    header: "Items",
    accessorFn: (o) => o.items.map((i) => i.name).join(", "),
    cell: ({ row }) => <span className="block max-w-64 truncate text-xs text-steel-500">{row.original.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</span>,
  },
  {
    id: "status",
    header: "Status",
    accessorFn: (o) => o.status,
    cell: ({ row }) => <StatusChip tone={ORDER_META[row.original.status].tone}>{ORDER_META[row.original.status].label}</StatusChip>,
  },
  {
    id: "total",
    header: "Total (est.)",
    accessorFn: (o) => orderTotalUsdCents(o),
    cell: ({ row }) => <CurrencyAmount usdCents={orderTotalUsdCents(row.original)} size="sm" showEquivalent={false} />,
  },
];

export default function OrdersPage() {
  const router = useRouter();
  const { orders } = useAdmin();
  const [filter, setFilter] = useState("open");

  const open = orders.filter((o) => !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status));
  const done = orders.filter((o) => ["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.status));

  const filtered = useMemo(() => {
    if (filter === "open") return open;
    if (filter === "done") return done;
    if (filter === "action") return orders.filter((o) => o.status === "QUOTED" || o.status === "REQUESTED");
    return orders;
  }, [orders, filter, open, done]);

  return (
    <>
      <TaskHeader
        title="Shop for"
        highlight="Me"
        subtitle="Concierge purchase requests — quote, approve and hand off to the buyer team"
      />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        <Tabs
          tabs={[
            { id: "open", label: "Open", count: open.length },
            { id: "action", label: "Needs quote review", count: orders.filter((o) => o.status === "QUOTED" || o.status === "REQUESTED").length },
            { id: "done", label: "Closed", count: done.length },
            { id: "all", label: "All", count: orders.length },
          ]}
          active={filter}
          onChange={setFilter}
        />
        <Panel title="Purchase requests" icon={<ShoppingBag className="size-4" aria-hidden />}>
          <DataTable
            data={filtered}
            columns={columns}
            caption="Shop for Me orders"
            emptyTitle="No requests match"
            emptyBody="Customer purchase requests will appear here."
            onRowClick={(o) => router.push(`/orders/${o.id}`)}
            pageSize={10}
          />
        </Panel>
      </div>
    </>
  );
}