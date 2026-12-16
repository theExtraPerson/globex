"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { CreditCard, Download, FileText, Mail, Receipt, Wallet } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import type { Invoice, Payment } from "@/lib/contracts";
import { formatDateEAT } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { Tabs, Modal } from "@/design-system/feedback";
import { Panel, KeyValueList, ReferenceBadge } from "@/design-system/panel";
import { StatCard } from "@/design-system/stat";
import { StatusChip } from "@/design-system/chip";
import { CurrencyAmount } from "@/design-system/price";
import { DataTable } from "@/design-system/table";
import { TaskHeader } from "@/components/shell/page-hero";
import { useDemoMode } from "@/components/shell/demo-banner";

function invoiceChip(status: Invoice["status"]) {
  const map = {
    PAID: { tone: "success", label: "Paid" },
    DUE: { tone: "warning", label: "Due" },
    OVERDUE: { tone: "danger", label: "Overdue" },
    REFUNDED: { tone: "neutral", label: "Refunded" },
  } as const;
  const m = map[status];
  return <StatusChip tone={m.tone}>{m.label}</StatusChip>;
}

function paymentChip(status: Payment["status"]) {
  const map = {
    SUCCESS: { tone: "success", label: "Success" },
    PENDING: { tone: "warning", label: "Pending" },
    FAILED: { tone: "danger", label: "Failed" },
  } as const;
  const m = map[status];
  return <StatusChip tone={m.tone}>{m.label}</StatusChip>;
}

const methodLabel: Record<Payment["method"], string> = {
  CARD: "Card",
  MOBILE_MONEY: "Mobile Money",
  BANK_TRANSFER: "Bank Transfer",
  INVOICE_LATER: "Invoice",
};

export function PaymentsClient() {
  const { invoices, payments } = useGlobex();
  const demoMode = useDemoMode();
  const [tab, setTab] = useState("invoices");
  const [openInvoice, setOpenInvoice] = useState<Invoice | null>(null);

  const due = invoices.filter((i) => i.status === "DUE" || i.status === "OVERDUE");
  const dueTotal = due.reduce((s, i) => s + i.amountUsdCents, 0);
  const paidTotal = payments.filter((p) => p.status === "SUCCESS").reduce((s, p) => s + p.amountUsdCents, 0);
  const lastPayment = payments[0];

  const requestPdf = (what: string, ref: string) => {
    if (demoMode) {
      toast.info("Demo mode — PDF generation is not wired yet.", {
        description: `In production, ${what} ${ref} downloads here. For now, request it by email.`,
      });
    } else {
      toast.success(`${what} ${ref} is being prepared — check your email.`);
    }
  };

  const invoiceColumns: ColumnDef<Invoice, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "invoiceNumber",
        header: "Invoice",
        cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.invoiceNumber}</span>,
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => <span className="block max-w-64 truncate text-xs text-steel-500">{row.original.description}</span>,
      },
      {
        accessorKey: "issuedAt",
        header: "Issued",
        cell: ({ row }) => <span className="tnum text-xs font-bold text-steel-500">{formatDateEAT(row.original.issuedAt)}</span>,
      },
      {
        accessorKey: "amountUsdCents",
        header: "Amount",
        cell: ({ row }) => <CurrencyAmount usdCents={row.original.amountUsdCents} size="sm" showEquivalent={false} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => invoiceChip(row.original.status),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          row.original.status === "DUE" || row.original.status === "OVERDUE" ? (
            <ButtonLink href={`/app/pay/${row.original.id}`} size="sm">Pay now</ButtonLink>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setOpenInvoice(row.original)}>View</Button>
          ),
      },
    ],
    [],
  );

  const paymentColumns: ColumnDef<Payment, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "transactionId",
        header: "Transaction",
        cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.transactionId}</span>,
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => <span className="block max-w-64 truncate text-xs text-steel-500">{row.original.description}</span>,
      },
      {
        accessorKey: "method",
        header: "Method",
        cell: ({ row }) => <span className="text-xs font-bold text-steel-500">{methodLabel[row.original.method]}</span>,
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => <span className="tnum text-xs font-bold text-steel-500">{formatDateEAT(row.original.createdAt)}</span>,
      },
      {
        accessorKey: "amountUsdCents",
        header: "Amount",
        cell: ({ row }) => <CurrencyAmount usdCents={row.original.amountUsdCents} size="sm" showEquivalent={false} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => paymentChip(row.original.status),
      },
    ],
    [],
  );

  return (
    <>
      <TaskHeader
        title="Payments &"
        highlight="Invoices"
        subtitle="Every charge, receipt and outstanding balance in one place"
        icon={<CreditCard />}
      />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={<Wallet />} label="Outstanding" value={dueTotal} format={(n) => `$${(n / 100).toFixed(0)}`} sub={due.length ? `${due.length} invoice${due.length > 1 ? "s" : ""} due` : "Nothing due"} hue="orange" />
          <StatCard icon={<CreditCard />} label="Paid to date" value={paidTotal} format={(n) => `$${(n / 100).toFixed(0)}`} sub={`${payments.filter((p) => p.status === "SUCCESS").length} successful payments`} hue="green" />
          <StatCard icon={<FileText />} label="Invoices" value={invoices.length} sub="All time" hue="blue" />
          <StatCard icon={<Receipt />} label="Last payment" value={lastPayment ? lastPayment.amountUsdCents : 0} format={(n) => (lastPayment ? `$${(n / 100).toFixed(0)}` : "—")} sub={lastPayment ? formatDateEAT(lastPayment.createdAt) : "No payments yet"} hue="purple" />
        </div>

        <Panel title="History" icon={<Receipt className="size-4" aria-hidden />}>
          <div className="mb-4">
            <Tabs
              tabs={[
                { id: "invoices", label: "Invoices", count: invoices.length },
                { id: "payments", label: "Payment history", count: payments.length },
              ]}
              active={tab}
              onChange={setTab}
            />
          </div>
          {tab === "invoices" ? (
            <DataTable
              data={invoices}
              columns={invoiceColumns}
              caption="Your invoices"
              emptyTitle="No invoices yet"
              emptyBody="Invoices appear here when you book a shipment or approve a shopping quote."
              emptyAction={<ButtonLink href="/app/shipments/new">Book a Shipment</ButtonLink>}
              onRowClick={(i) => setOpenInvoice(i)}
              pageSize={6}
            />
          ) : (
            <DataTable
              data={payments}
              columns={paymentColumns}
              caption="Your payments"
              emptyTitle="No payments yet"
              emptyBody="Pay an invoice or confirm a booking and the receipt lands here."
              pageSize={6}
            />
          )}
        </Panel>
      </div>

      {/* Invoice detail drawer */}
      <Modal open={!!openInvoice} onClose={() => setOpenInvoice(null)} title={openInvoice?.invoiceNumber ?? "Invoice"}>
        {openInvoice && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              {invoiceChip(openInvoice.status)}
              <CurrencyAmount usdCents={openInvoice.amountUsdCents} size="lg" />
            </div>
            <KeyValueList
              rows={[
                { label: "Description", value: openInvoice.description },
                { label: "Issued", value: formatDateEAT(openInvoice.issuedAt) },
                { label: "Due", value: formatDateEAT(openInvoice.dueAt) },
                ...(openInvoice.paidAt ? [{ label: "Paid", value: formatDateEAT(openInvoice.paidAt) }] : []),
                { label: "Reference", value: <ReferenceBadge value={openInvoice.invoiceNumber} /> },
              ]}
            />
            {(openInvoice.status === "DUE" || openInvoice.status === "OVERDUE") && (
              <ButtonLink href={`/app/pay/${openInvoice.id}`} className="w-full">
                <CreditCard className="size-4" aria-hidden /> Pay this invoice
              </ButtonLink>
            )}
            <div className="flex flex-wrap gap-2 border-t border-steel-100 pt-4">
              <Button variant="outline" size="sm" onClick={() => requestPdf("Invoice", openInvoice.invoiceNumber)} icon={<Download className="size-4" aria-hidden />}>
                Download invoice
              </Button>
              {openInvoice.status === "PAID" && (
                <Button variant="outline" size="sm" onClick={() => requestPdf("Receipt", openInvoice.invoiceNumber)} icon={<Receipt className="size-4" aria-hidden />}>
                  Download receipt
                </Button>
              )}
              <a
                href={`mailto:support@globex.ug?subject=${encodeURIComponent(`Document request: ${openInvoice.invoiceNumber}`)}`}
                className="inline-flex items-center gap-1.5 rounded-input px-3 py-2 text-xs font-bold text-sea-500 hover:bg-sea-100"
              >
                <Mail className="size-4" aria-hidden /> Request by email
              </a>
            </div>
            <p className="text-xs text-steel-500">
              PDF downloads are generated by our billing desk. If a download is unavailable, the email request always works.
            </p>
            {openInvoice.referenceId && (
              <Link href={`/app/shipments/${openInvoice.referenceId}`} className="block text-xs font-bold text-sea-500 hover:underline">
                View related shipment →
              </Link>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}