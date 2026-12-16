"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, CheckCircle2, Package, Plus, Search, Truck } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import type { Shipment } from "@/lib/contracts";
import { countryFlag, countryName } from "@/lib/contracts";
import { formatDateEAT } from "@/lib/utils";
import { ButtonLink } from "@/design-system/button";
import { Tabs } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { StatCard } from "@/design-system/stat";
import { shipmentStatusChip } from "@/design-system/chip";
import { MiniTimeline } from "@/design-system/timeline";
import { CurrencyAmount } from "@/design-system/price";
import { DataTable } from "@/design-system/table";
import { TaskHeader } from "@/components/shell/page-hero";

const columns: ColumnDef<Shipment, unknown>[] = [
  {
    accessorKey: "trackingNumber",
    header: "Reference",
    cell: ({ row }) => (
      <span className="tnum font-extrabold text-navy-900">{row.original.trackingNumber}</span>
    ),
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
    id: "status",
    header: "Status",
    accessorFn: (s) => s.exception ?? s.currentStage,
    cell: ({ row }) => shipmentStatusChip(row.original.currentStage, row.original.exception, row.original.mode),
  },
  {
    accessorKey: "eta",
    header: "ETA",
    cell: ({ row }) => <span className="tnum text-xs font-bold text-steel-500">{formatDateEAT(row.original.eta)}</span>,
  },
  {
    accessorKey: "totalUsdCents",
    header: "Total",
    cell: ({ row }) => <CurrencyAmount usdCents={row.original.totalUsdCents} size="sm" showEquivalent={false} />,
  },
];

export function ShipmentsClient() {
  const router = useRouter();
  const { shipments } = useGlobex();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const active = shipments.filter((s) => s.currentStage !== "DELIVERED");
  const delivered = shipments.filter((s) => s.currentStage === "DELIVERED");
  const attention = shipments.filter((s) => s.exception);

  const filtered = useMemo(() => {
    let list = shipments;
    if (filter === "active") list = active;
    if (filter === "delivered") list = delivered;
    if (filter === "attention") list = attention;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((s) =>
        (s.trackingNumber + " " + s.cargoDescription + " " + countryName(s.originCountry)).toLowerCase().includes(q),
      );
    }
    return list;
  }, [shipments, filter, query, active, delivered, attention]);

  return (
    <>
      <TaskHeader
        title="My"
        highlight="Shipments"
        subtitle="Every booking, live status and full history"
        icon={<Truck />}
        action={<ButtonLink href="/app/shipments/new"><Plus className="size-4" aria-hidden /> New Booking</ButtonLink>}
      />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-3 gap-3">
          <StatCard icon={<Truck />} label="Active" value={active.length} hue="blue" onClick={() => setFilter("active")} />
          <StatCard icon={<CheckCircle2 />} label="Delivered" value={delivered.length} hue="green" onClick={() => setFilter("delivered")} />
          <StatCard icon={<AlertTriangle />} label="Needs attention" value={attention.length} hue="orange" onClick={() => setFilter("attention")} />
        </div>

        <Panel title="All shipments" icon={<Package className="size-4" aria-hidden />}>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              tabs={[
                { id: "all", label: "All", count: shipments.length },
                { id: "active", label: "Active", count: active.length },
                { id: "delivered", label: "Delivered", count: delivered.length },
                { id: "attention", label: "Attention", count: attention.length },
              ]}
              active={filter}
              onChange={setFilter}
            />
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-steel-400" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reference or cargo…"
                aria-label="Search shipments"
                className="h-10 w-full rounded-input border-2 border-steel-200 bg-white pr-3 pl-9 text-sm placeholder:text-steel-400 focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block">
            <DataTable
              data={filtered}
              columns={columns}
              caption="Your shipments"
              emptyTitle="No shipments match"
              emptyBody={query ? "Try a different search, or clear the filters." : "Book your first shipment to see it here."}
              emptyAction={<ButtonLink href="/app/shipments/new">Book a Shipment</ButtonLink>}
              onRowClick={(s) => router.push(`/app/shipments/${s.id}`)}
              pageSize={8}
            />
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {filtered.length === 0 && (
              <li className="rounded-input border-2 border-dashed border-steel-200 p-6 text-center text-sm text-steel-500">
                No shipments match. <Link href="/app/shipments/new" className="font-bold text-brand-600">Book one</Link>.
              </li>
            )}
            {filtered.map((s) => (
              <li key={s.id}>
                <Link href={`/app/shipments/${s.id}`} className="block rounded-input border border-steel-100 p-4 hover:border-brand-500/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tnum text-sm font-extrabold text-navy-900">{s.trackingNumber}</span>
                    {shipmentStatusChip(s.currentStage, s.exception, s.mode)}
                  </div>
                  <p className="mt-1 truncate text-xs text-steel-500">
                    {countryFlag(s.originCountry)} {s.originCountry} → {countryFlag(s.destinationCountry)} {s.destinationCountry} · {s.cargoDescription}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <MiniTimeline stage={s.currentStage} />
                    <CurrencyAmount usdCents={s.totalUsdCents} size="sm" showEquivalent={false} />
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