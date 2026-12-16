"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { Search, Truck } from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import type { Shipment } from "@globex/contracts";
import { countryFlag, countryName } from "@globex/contracts";
import { DataTable } from "@globex/ui";
import { Panel } from "@globex/ui";
import { Tabs } from "@globex/ui";
import { shipmentStatusChip } from "@globex/ui";
import { CurrencyAmount } from "@globex/ui";
import { TaskHeader } from "../task-header";

const columns: ColumnDef<Shipment, unknown>[] = [
  {
    accessorKey: "trackingNumber",
    header: "Reference",
    cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.trackingNumber}</span>,
  },
  {
    id: "route",
    header: "Route & cargo",
    accessorFn: (s) => `${countryName(s.originCountry)} ${s.cargoDescription}`,
    cell: ({ row }) => (
      <span className="block max-w-56">
        <span className="block text-xs font-bold text-navy-900">
          {countryFlag(row.original.originCountry)} {row.original.originCountry} → {countryFlag(row.original.destinationCountry)} {row.original.destinationCountry} · {row.original.mode}
        </span>
        <span className="block truncate text-xs text-steel-500">{row.original.cargoDescription}</span>
      </span>
    ),
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => <span className="text-xs font-bold text-steel-500">{row.original.receiver.name}</span>,
  },
  {
    id: "status",
    header: "Status",
    accessorFn: (s) => s.exception ?? s.currentStage,
    cell: ({ row }) => shipmentStatusChip(row.original.currentStage, row.original.exception, row.original.mode),
  },
  {
    accessorKey: "totalUsdCents",
    header: "Total",
    cell: ({ row }) => <CurrencyAmount usdCents={row.original.totalUsdCents} size="sm" showEquivalent={false} />,
  },
];

export default function ShipmentsPage() {
  const router = useRouter();
  const { shipments } = useAdmin();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let list = shipments;
    if (filter === "active") list = list.filter((s) => s.currentStage !== "DELIVERED");
    if (filter === "delivered") list = list.filter((s) => s.currentStage === "DELIVERED");
    if (filter === "attention") list = list.filter((s) => s.exception);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((s) => (s.trackingNumber + " " + s.cargoDescription + " " + s.receiver.name).toLowerCase().includes(q));
    return list;
  }, [shipments, filter, query]);

  return (
    <>
      <TaskHeader
        title="Shipment"
        highlight="Operations"
        subtitle="All bookings across the network — advance stages from the detail view"
        action={<div className="relative w-full sm:w-64"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-steel-400" aria-hidden /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reference or customer…" aria-label="Search shipments" className="h-10 w-full rounded-input border-2 border-white/20 bg-white/10 pr-3 pl-9 text-sm text-white placeholder:text-white/50 focus:border-brand-500 focus:outline-none" /></div>}
      />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        <Tabs
          tabs={[
            { id: "all", label: "All", count: shipments.length },
            { id: "active", label: "Active", count: shipments.filter((s) => s.currentStage !== "DELIVERED").length },
            { id: "delivered", label: "Delivered", count: shipments.filter((s) => s.currentStage === "DELIVERED").length },
            { id: "attention", label: "Attention", count: shipments.filter((s) => s.exception).length },
          ]}
          active={filter}
          onChange={setFilter}
        />
        <Panel title="Shipments" icon={<Truck className="size-4" aria-hidden />}>
          <DataTable
            data={filtered}
            columns={columns}
            caption="All shipments"
            emptyTitle="No shipments match"
            emptyBody={query ? "Try a different search." : "Bookings will appear here."}
            onRowClick={(s) => router.push(`/shipments/${s.id}`)}
            pageSize={10}
          />
        </Panel>
      </div>
    </>
  );
}