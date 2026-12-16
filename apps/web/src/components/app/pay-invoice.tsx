"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useGlobex } from "@/lib/hooks";
import { store, invoiceById } from "@/lib/store";
import type { Payment, PaymentMethod } from "@/lib/contracts";
import { formatDateEAT } from "@/lib/utils";
import { ButtonLink } from "@/design-system/button";
import { Alert, EmptyState } from "@/design-system/feedback";
import { Panel, KeyValueList, ReferenceBadge } from "@/design-system/panel";
import { CurrencyAmount } from "@/design-system/price";
import { PaymentMethodSelector, PaymentProcessor } from "@/design-system/payment";
import { TaskHeader } from "@/components/shell/page-hero";
import { useDemoMode } from "@/components/shell/demo-banner";

export function PayInvoiceClient({ invoiceId }: { invoiceId: string }) {
  const state = useGlobex();
  const demoMode = useDemoMode();
  const reduce = useReducedMotion();
  const invoice = invoiceById(state, invoiceId);
  const [method, setMethod] = useState<PaymentMethod>("CARD");
  const [receipt, setReceipt] = useState<Payment | null>(null);

  if (!invoice) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState
          icon={<CreditCard className="size-7" aria-hidden />}
          title="Invoice not found"
          body="This invoice may have been removed, or the link is wrong."
          action={<ButtonLink href="/app/payments">Back to Payments</ButtonLink>}
        />
      </div>
    );
  }

  if (invoice.status === "PAID" || receipt) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-lg rounded-card bg-white p-8 text-center shadow-2">
          <motion.span
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-100 text-success-600"
          >
            <CheckCircle2 className="size-8" aria-hidden />
          </motion.span>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">
            {receipt ? "Payment successful" : "Already paid"}
          </h1>
          <p className="mt-1 text-sm text-steel-500">
            {invoice.invoiceNumber} · {invoice.description}
          </p>
          <div className="mt-4 flex justify-center">
            <CurrencyAmount usdCents={invoice.amountUsdCents} size="xl" />
          </div>
          {receipt && (
            <div className="mt-5 flex justify-center">
              <ReferenceBadge value={receipt.transactionId} />
            </div>
          )}
          <p className="mt-4 text-xs text-steel-500">
            A receipt is available in Payments &amp; Invoices. Thank you for shipping with Globex.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <ButtonLink href="/app/payments">View receipts</ButtonLink>
            <ButtonLink href="/app" variant="outline">Back to dashboard</ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (invoice.status === "REFUNDED") {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState
          icon={<CreditCard className="size-7" aria-hidden />}
          title="This invoice was refunded"
          body="No payment is due. See Payments & Invoices for the refund record."
          action={<ButtonLink href="/app/payments">Back to Payments</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <>
      <TaskHeader
        title="Pay invoice"
        highlight={invoice.invoiceNumber}
        subtitle={invoice.description}
        icon={<CreditCard />}
        action={<ButtonLink href="/app/payments" variant="outline">All invoices</ButtonLink>}
      />
      <div className="grid items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Choose a payment method" icon={<CreditCard className="size-4" aria-hidden />}>
          <div className="space-y-5">
            {invoice.status === "OVERDUE" && (
              <Alert tone="danger" title="This invoice is overdue">
                <p>It was due {formatDateEAT(invoice.dueAt)}. Pay now to avoid further delays to your shipment.</p>
              </Alert>
            )}
            <div className="flex items-center justify-between rounded-input bg-brand-50 px-4 py-3">
              <span className="text-sm font-bold text-navy-900">Amount due</span>
              <CurrencyAmount usdCents={invoice.amountUsdCents} size="lg" showEquivalent={false} />
            </div>
            <PaymentMethodSelector value={method} onChange={setMethod} />
            <PaymentProcessor
              method={method}
              amountUsdCents={invoice.amountUsdCents}
              reference={invoice.invoiceNumber}
              demoMode={demoMode}
              onSuccess={() => {
                const payment = store.payInvoice(invoice.id, method);
                if (payment) setReceipt(payment);
              }}
            />
            <p className="flex items-center gap-1.5 text-xs text-steel-500">
              <ShieldCheck className="size-4 text-success-600" aria-hidden />
              Payments are processed over encrypted connections. Retrying a failed payment never double-charges you.
            </p>
          </div>
        </Panel>
        <Panel title="Invoice summary" icon={<CreditCard className="size-4" aria-hidden />}>
          <KeyValueList
            rows={[
              { label: "Invoice", value: invoice.invoiceNumber },
              { label: "Description", value: invoice.description },
              { label: "Issued", value: formatDateEAT(invoice.issuedAt) },
              { label: "Due", value: formatDateEAT(invoice.dueAt) },
              { label: "Amount", value: <CurrencyAmount usdCents={invoice.amountUsdCents} size="sm" /> },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}