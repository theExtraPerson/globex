"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Receipt, Wallet } from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import type { Invoice, Payment } from "@globex/contracts";
import { formatDateTimeEAT } from "@globex/shared";
import { DataTable, Panel, StatCard, StatusChip, type ChipTone } from "@globex/ui";
import { CurrencyAmount } from "@globex/ui";
import { TaskHeader } from "../task-header";

const invoiceColumns: ColumnDef<Invoice, unknown>[] = [
  {
    accessorKey: "invoiceNumber",
    header: "Invoice",
    cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.invoiceNumber}</span>,
  },
  {
    id: "description",
    header: "Description",
    accessorFn: (i) => i.description,
    cell: ({ row }) => <span className="block max-w-64 truncate text-xs text-steel-500">{row.original.description}</span>,
  },
  {
    id: "status",
    header: "Status",
    accessorFn: (i) => i.status,
    cell: ({ row }) => {
      const tone: Record<Invoice["status"], ChipTone> = { PAID: "success", DUE: "warning", OVERDUE: "danger", REFUNDED: "info" };
      return <StatusChip tone={tone[row.original.status]}>{row.original.status.toLowerCase()}</StatusChip>;
    },
  },
  {
    accessorKey: "amountUsdCents",
    header: "Amount",
    cell: ({ row }) => <CurrencyAmount usdCents={row.original.amountUsdCents} size="sm" showEquivalent={false} />,
  },
  {
    accessorKey: "issuedAt",
    header: "Issued",
    cell: ({ row }) => <span className="text-xs text-steel-500">{formatDateTimeEAT(row.original.issuedAt)}</span>,
  },
];

const paymentColumns: ColumnDef<Payment, unknown>[] = [
  {
    accessorKey: "transactionId",
    header: "Transaction",
    cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.transactionId}</span>,
  },
  {
    id: "description",
    header: "For",
    accessorFn: (p) => p.description,
    cell: ({ row }) => <span className="block max-w-64 truncate text-xs text-steel-500">{row.original.description}</span>,
  },
  {
    id: "method",
    header: "Method",
    accessorFn: (p) => p.method,
    cell: ({ row }) => <StatusChip tone="info">{row.original.method.replaceAll("_", " ")}</StatusChip>,
  },
  {
    id: "status",
    header: "Status",
    accessorFn: (p) => p.status,
    cell: ({ row }) => <StatusChip tone={row.original.status === "SUCCESS" ? "success" : row.original.status === "FAILED" ? "danger" : "warning"}>{row.original.status.toLowerCase()}</StatusChip>,
  },
  {
    accessorKey: "amountUsdCents",
    header: "Amount",
    cell: ({ row }) => <CurrencyAmount usdCents={row.original.amountUsdCents} size="sm" showEquivalent={false} />,
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => <span className="text-xs text-steel-500">{formatDateTimeEAT(row.original.createdAt)}</span>,
  },
];

export default function PaymentsPage() {
  const { payments, invoices } = useAdmin();
  const [tab, setTab] = useState<"invoices" | "payments">("invoices");

  const collected = useMemo(() => payments.filter((p) => p.status === "SUCCESS").reduce((s, p) => s + p.amountUsdCents, 0), [payments]);
  const outstanding = useMemo(() => invoices.filter((i) => i.status === "DUE" || i.status === "OVERDUE").reduce((s, i) => s + i.amountUsdCents, 0), [invoices]);

  return (
    <>
      <TaskHeader title="Payments &" highlight="Invoices" subtitle="Every charge and settlement across the network" />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon={<Wallet />} label="Collected" value={collected} format={(n) => `$${(n / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`} sub={`${payments.length} transactions`} hue="green" />
          <StatCard icon={<Receipt />} label="Outstanding" value={outstanding} format={(n) => `$${(n / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`} sub={`${invoices.filter((i) => i.status === "DUE" || i.status === "OVERDUE").length} open invoices`} hue="orange" />
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => setTab("invoices")} className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors ${tab === "invoices" ? "bg-navy-900 text-white" : "bg-white text-navy-900 shadow-1"}`}>
            Invoices ({invoices.length})
          </button>
          <button type="button" onClick={() => setTab("payments")} className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition-colors ${tab === "payments" ? "bg-navy-900 text-white" : "bg-white text-navy-900 shadow-1"}`}>
            Payments ({payments.length})
          </button>
        </div>

        <Panel title={tab === "invoices" ? "Invoices" : "Payment history"} icon={tab === "invoices" ? <Receipt className="size-4" aria-hidden /> : <Wallet className="size-4" aria-hidden />}>
          {tab === "invoices" ? (
            <DataTable data={invoices} columns={invoiceColumns} caption="All invoices" emptyTitle="No invoices yet" emptyBody="Invoices appear when shipments or orders are billed." pageSize={10} />
          ) : (
            <DataTable data={payments} columns={paymentColumns} caption="All payments" emptyTitle="No payments yet" emptyBody="Completed payment transactions will appear here." pageSize={10} />
          )}
        </Panel>
      </div>
    </>
  );
}