"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft, CheckCircle2, Clock, CreditCard, ExternalLink, Package, ShoppingBag, Truck, XCircle,
} from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store, orderTotalUsdCents } from "@/lib/store";
import type { PaymentMethod, QuoteLine } from "@/lib/contracts";
import { formatDateEAT, formatDateTimeEAT } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { Alert, EmptyState, Modal } from "@/design-system/feedback";
import { Panel, KeyValueList, ReferenceBadge } from "@/design-system/panel";
import { Stepper, type StepDef } from "@/design-system/stepper";
import { PriceBreakdown, CurrencyAmount } from "@/design-system/price";
import { PaymentMethodSelector, PaymentProcessor } from "@/design-system/payment";
import { TaskHeader } from "@/components/shell/page-hero";
import { useDemoMode } from "@/components/shell/demo-banner";
import { orderStatusChip } from "./orders";

const ORDER_STEPS: StepDef[] = [
  { id: "request", label: "Request" },
  { id: "quote", label: "Quote approval" },
  { id: "payment", label: "Payment" },
  { id: "tracking", label: "Tracking" },
];

function stepIndex(status: string): { current: number; failed?: number } {
  switch (status) {
    case "REQUESTED": return { current: 0 };
    case "QUOTED": return { current: 1 };
    case "AWAITING_PAYMENT": return { current: 2 };
    case "DELIVERED": return { current: 4 };
    case "CANCELLED": return { current: 1, failed: 1 };
    case "REFUNDED": return { current: 2, failed: 2 };
    default: return { current: 3 };
  }
}

const PROGRESS_COPY: Record<string, { title: string; body: string }> = {
  PURCHASING: { title: "We are buying your item", body: "Our sourcing desk is placing the order with the store. You will be notified the moment it is confirmed." },
  SUPPLIER_TRACKING: { title: "On its way to our warehouse", body: "The store has dispatched your item. We track it daily until it reaches our origin warehouse." },
  AT_WAREHOUSE: { title: "Received at the origin warehouse", body: "Your item is checked, photographed and registered. It joins the next available freight departure." },
  SHIPPING: { title: "Freight to Uganda", body: "Your item is on the way to Uganda. Follow the linked shipment for the full 10-stage timeline." },
};

export function OrderDetailClient({ id }: { id: string }) {
  const state = useGlobex();
  const demoMode = useDemoMode();
  const order = state.orders.find((o) => o.id === id || o.orderNumber === id);
  const [method, setMethod] = useState<PaymentMethod>("CARD");
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!order) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState
          icon={<ShoppingBag className="size-7" aria-hidden />}
          title="Order not found"
          body="This request may have been removed, or the link is wrong."
          action={<ButtonLink href="/app/orders">Back to Orders</ButtonLink>}
        />
      </div>
    );
  }

  const { current, failed } = stepIndex(order.status);
  const total = orderTotalUsdCents(order);
  const quote = order.quote;
  const quoteLines: QuoteLine[] = quote
    ? [
        { label: `Products (${order.items.reduce((s, i) => s + i.quantity, 0)} item(s))`, usdCents: quote.productUsdCents },
        { label: "Globex service fee", usdCents: quote.serviceFeeUsdCents, hint: "Covers purchasing, quality check and repacking." },
        { label: "Freight to Uganda", usdCents: quote.freightUsdCents, estimate: true, hint: "Estimate based on typical weight — trued up at the warehouse." },
        { label: "Customs & duties estimate", usdCents: quote.customsEstimateUsdCents, estimate: true, hint: "URA assesses the final amount; we refund any difference." },
      ]
    : [];
  const quoteExpired = quote ? Date.now() > new Date(quote.validUntil).getTime() : false;
  const cancellable = ["REQUESTED", "QUOTED", "AWAITING_PAYMENT"].includes(order.status);
  const progress = PROGRESS_COPY[order.status];
  const linkedShipment = order.shipmentId ? state.shipments.find((s) => s.id === order.shipmentId) : undefined;

  const cancel = () => {
    const willRefund = order.paid;
    store.cancelOrder(order.id);
    setConfirmCancel(false);
    if (willRefund) toast.success("Order cancelled — refund issued", { description: "The refund appears in Payments & Invoices within 3–5 business days." });
    else toast.success("Order cancelled");
  };

  return (
    <>
      <TaskHeader
        title="Order"
        highlight={order.orderNumber}
        subtitle={order.items.map((i) => i.name).join(", ")}
        icon={<ShoppingBag />}
        action={<ButtonLink href="/app/orders" variant="outline"><ArrowLeft className="size-4" aria-hidden /> All orders</ButtonLink>}
      />

      <div className="space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-3 rounded-card bg-white p-4 shadow-1">
          {orderStatusChip(order.status)}
          <ReferenceBadge value={order.orderNumber} />
          <span className="ml-auto text-xs font-bold text-steel-500">Updated {formatDateTimeEAT(order.updatedAt)}</span>
        </div>

        <div className="rounded-card bg-white p-4 shadow-1 sm:p-5">
          <Stepper steps={ORDER_STEPS} current={current} failedStep={failed} />
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {/* Stage-specific action area */}
            {order.status === "REQUESTED" && (
              <Alert tone="info" title="Our sourcing desk is on it">
                <p>We are checking availability and price with {order.items[0]?.store ?? "the store"}. A full quote lands here within 24 hours{demoMode ? " (a few seconds in this demo)" : ""} — you approve before anything is bought.</p>
              </Alert>
            )}

            {order.status === "QUOTED" && quote && (
              <Panel title="Your quote — approve to proceed" icon={<CheckCircle2 className="size-4" aria-hidden />}>
                {quoteExpired ? (
                  <Alert tone="warning" title="This quote expired">
                    <p>Prices were locked for 48 hours. Contact support to re-quote at current prices — nothing has been charged.</p>
                    <ButtonLink href={`/app/support/new?shipment=${order.id}`} size="sm" variant="outline" className="mt-3">Request a re-quote</ButtonLink>
                  </Alert>
                ) : (
                  <div className="space-y-4">
                    <PriceBreakdown
                      lines={quoteLines}
                      totalUsdCents={total}
                      totalLabel="Total (estimates labelled)"
                      estimate
                      footer={`Quote valid until ${formatDateEAT(quote.validUntil)}. If the store price changes before purchase, we re-quote and you approve again — never a surprise charge.`}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button size="lg" onClick={() => { store.approveOrderQuote(order.id); toast.success("Quote approved — proceed to payment"); }}>
                        Approve quote <CheckCircle2 className="size-4" aria-hidden />
                      </Button>
                      <Button size="lg" variant="outline" onClick={() => setConfirmCancel(true)}>Decline & cancel</Button>
                    </div>
                  </div>
                )}
              </Panel>
            )}

            {order.status === "AWAITING_PAYMENT" && quote && (
              <Panel title="Payment" icon={<CreditCard className="size-4" aria-hidden />}>
                <div className="space-y-5">
                  <div className="flex items-center justify-between rounded-input bg-brand-50 px-4 py-3">
                    <span className="text-sm font-bold text-navy-900">Amount due</span>
                    <CurrencyAmount usdCents={total} size="lg" showEquivalent={false} />
                  </div>
                  <PaymentMethodSelector value={method} onChange={setMethod} />
                  <PaymentProcessor
                    method={method}
                    amountUsdCents={total}
                    reference={order.orderNumber}
                    demoMode={demoMode}
                    onSuccess={() => {
                      const updated = store.payOrder(order.id, method);
                      if (updated) toast.success("Payment received — we are buying your item now");
                    }}
                  />
                </div>
              </Panel>
            )}

            {progress && (
              <Panel title={progress.title} icon={<Truck className="size-4" aria-hidden />}>
                <p className="text-sm text-steel-500">{progress.body}</p>
                {linkedShipment && (
                  <ButtonLink href={`/app/shipments/${linkedShipment.id}`} className="mt-4">
                    <Truck className="size-4" aria-hidden /> Track shipment {linkedShipment.trackingNumber}
                  </ButtonLink>
                )}
                {order.status === "SHIPPING" && !linkedShipment && (
                  <p className="mt-3 text-xs text-steel-500">A shipment reference will appear here once your cargo is manifested.</p>
                )}
              </Panel>
            )}

            {order.status === "DELIVERED" && (
              <Alert tone="success" title="Delivered — enjoy!">
                <p>Your order completed its journey. If anything is wrong, open a claim within 7 days and we will make it right.</p>
                <ButtonLink href="/app/support/new" size="sm" variant="outline" className="mt-3">Report an issue</ButtonLink>
              </Alert>
            )}

            {(order.status === "CANCELLED" || order.status === "REFUNDED") && (
              <Alert tone="info" title={order.status === "REFUNDED" ? "Cancelled and refunded" : "Order cancelled"}>
                <p>
                  {order.status === "REFUNDED"
                    ? "Your payment was refunded in full. Refunds reach your original payment method within 3–5 business days."
                    : "This request was cancelled before purchase — nothing was charged."}
                </p>
              </Alert>
            )}

            {/* Items */}
            <Panel title={`Items (${order.items.length})`} icon={<Package className="size-4" aria-hidden />}>
              <ul className="divide-y divide-steel-100">
                {order.items.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-900">{i.quantity}× {i.name}</p>
                      <p className="text-xs text-steel-500">
                        {i.store}{i.variant ? ` · ${i.variant}` : ""}
                        {i.link && (
                          <> · <a href={i.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-bold text-sea-500 hover:underline">product link <ExternalLink className="size-3" aria-hidden /></a></>
                        )}
                      </p>
                    </div>
                    {i.unitPriceUsdCents > 0 ? (
                      <CurrencyAmount usdCents={i.unitPriceUsdCents * i.quantity} size="sm" showEquivalent={false} />
                    ) : (
                      <span className="shrink-0 text-xs font-bold text-steel-500">Price confirmed at quote</span>
                    )}
                  </li>
                ))}
              </ul>
              {order.notes && <p className="mt-3 rounded-input bg-mist/60 p-3 text-xs text-steel-500"><strong className="text-navy-900">Your notes:</strong> {order.notes}</p>}
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Order summary" icon={<ShoppingBag className="size-4" aria-hidden />}>
              <KeyValueList
                rows={[
                  { label: "Reference", value: order.orderNumber },
                  { label: "Requested", value: formatDateEAT(order.createdAt) },
                  { label: "Store", value: order.items[0]?.store ?? "—" },
                  ...(order.budgetUsdCents ? [{ label: "Your budget", value: <CurrencyAmount usdCents={order.budgetUsdCents} size="sm" showEquivalent={false} /> }] : []),
                  { label: order.quote ? "Quoted total" : "Estimated items", value: <CurrencyAmount usdCents={total} size="sm" /> },
                  { label: "Payment", value: order.paid ? <span className="font-extrabold text-success">Paid</span> : <span className="font-extrabold text-warning">Not paid</span> },
                ]}
              />
              {cancellable && (
                <Button variant="destructive" size="sm" className="mt-4 w-full" onClick={() => setConfirmCancel(true)} icon={<XCircle className="size-4" aria-hidden />}>
                  Cancel order
                </Button>
              )}
            </Panel>

            <div className="navy-panel rounded-card p-6 text-white shadow-2">
              <Clock className="size-6 text-brand-500" aria-hidden />
              <h2 className="mt-3 text-base font-extrabold">How Shop for Me works</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-white/80">
                <li>You send a link, photo or description.</li>
                <li>We quote one clear price — you approve.</li>
                <li>We buy, receive and ship to Uganda.</li>
                <li>You collect or we deliver to your door.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel this order?">
        <p className="text-sm text-steel-500">
          {order.paid
            ? "This order is already paid. Cancelling issues a full refund to your original payment method (3–5 business days)."
            : "Nothing has been charged yet. The request will be closed and our sourcing desk stood down."}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmCancel(false)}>Keep order</Button>
          <Button variant="destructive" onClick={cancel}>Yes, cancel</Button>
        </div>
      </Modal>
    </>
  );
}