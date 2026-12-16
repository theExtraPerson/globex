"use client";

import { use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, BadgeCheck, ShoppingBag } from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import { adminStore } from "@/lib/admin-store";
import { orderTotalUsdCents } from "@/lib/orders";
import { formatDateTimeEAT } from "@globex/shared";
import { Button, ButtonLink } from "@globex/ui";
import { Alert, EmptyState } from "@globex/ui";
import { Panel, KeyValueList, ReferenceBadge } from "@globex/ui";
import { StatusChip, type ChipTone } from "@globex/ui";
import { CurrencyAmount } from "@globex/ui";
import { TaskHeader } from "../../task-header";

const STATUS_META: Record<string, { label: string; tone: ChipTone }> = {
  REQUESTED: { label: "Requested", tone: "info" },
  QUOTED: { label: "Quoted — awaiting customer approval", tone: "warning" },
  AWAITING_PAYMENT: { label: "Awaiting payment", tone: "warning" },
  PURCHASING: { label: "Purchasing", tone: "info" },
  SUPPLIER_TRACKING: { label: "Supplier tracking", tone: "info" },
  AT_WAREHOUSE: { label: "At overseas warehouse", tone: "info" },
  SHIPPING: { label: "Shipping to Uganda", tone: "accent" },
  DELIVERED: { label: "Delivered", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "danger" },
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { orders } = useAdmin();
  const order = orders.find((o) => o.id === id || o.orderNumber === id);

  if (!order) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState title="Order not found" body="The request may have been archived." action={<ButtonLink href="/orders">Back to orders</ButtonLink>} />
      </div>
    );
  }

  const meta = STATUS_META[order.status] ?? { label: order.status, tone: "info" as ChipTone };

  return (
    <>
      <TaskHeader
        title="Request"
        highlight={order.orderNumber}
        subtitle={`Created ${formatDateTimeEAT(order.createdAt)}`}
        action={<ButtonLink href="/orders" variant="secondary"><ArrowLeft className="size-4" aria-hidden /> All requests</ButtonLink>}
      />
      <div className="space-y-6 px-4 py-6 sm:px-6">
        {(order.status === "REQUESTED" || order.status === "QUOTED") && (
          <Alert tone="warning" title="Quote review needed">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-steel-500">
                {order.status === "QUOTED"
                  ? "The draft quote is ready — approve it to send to the customer for payment."
                  : "A buyer quote is still being prepared."}
              </span>
              {order.status === "QUOTED" && (
                <Button
                  size="sm"
                  onClick={() => {
                    adminStore.approveOrderQuote(order.id);
                    toast.success("Quote approved", { description: `${order.orderNumber} moved to awaiting payment.` });
                  }}
                >
                  <BadgeCheck className="size-4" aria-hidden /> Approve quote
                </Button>
              )}
            </div>
          </Alert>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Panel title="Items" icon={<ShoppingBag className="size-4" aria-hidden />}>
              <ul className="divide-y divide-steel-100">
                {order.items.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy-900">{i.name}</p>
                      <p className="text-xs text-steel-500">
                        {i.store} · qty {i.quantity}
                        {i.link && (
                          <a href={i.link} target="_blank" rel="noreferrer" className="ml-2 font-bold text-brand-600 hover:underline">
                            View product ↗
                          </a>
                        )}
                      </p>
                    </div>
                    {i.unitPriceUsdCents > 0 ? (
                      <CurrencyAmount usdCents={i.unitPriceUsdCents * i.quantity} size="sm" showEquivalent={false} />
                    ) : (
                      <span className="shrink-0 text-xs font-bold text-steel-500">Price at quote</span>
                    )}
                  </li>
                ))}
              </ul>
              {order.notes && <p className="mt-3 rounded-input bg-mist p-3 text-xs text-steel-500">{order.notes}</p>}
            </Panel>

            <Panel title="Quote">
              {order.quote ? (
                <div className="space-y-2">
                  <KeyValueList
                    rows={[
                      { label: "Product", value: <CurrencyAmount usdCents={order.quote.productUsdCents} size="sm" showEquivalent={false} /> },
                      { label: "Service fee", value: <CurrencyAmount usdCents={order.quote.serviceFeeUsdCents} size="sm" showEquivalent={false} /> },
                      { label: "Freight", value: <CurrencyAmount usdCents={order.quote.freightUsdCents} size="sm" showEquivalent={false} /> },
                      { label: "Customs estimate", value: <CurrencyAmount usdCents={order.quote.customsEstimateUsdCents} size="sm" showEquivalent={false} /> },
                    ]}
                  />
                  <div className="flex items-center justify-between border-t border-steel-100 pt-3">
                    <span className="text-sm font-extrabold text-navy-900">Total</span>
                    <CurrencyAmount usdCents={orderTotalUsdCents(order)} size="md" />
                  </div>
                </div>
              ) : (
                <p className="py-2 text-sm text-steel-500">No quote yet — awaiting buyer pricing.</p>
              )}
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Status">
              <div className="flex items-center justify-between gap-3">
                <StatusChip tone={meta.tone}>{meta.label}</StatusChip>
                {order.paid && <StatusChip tone="success">Paid</StatusChip>}
              </div>
              {order.shipmentId && (
                <p className="mt-3 text-xs text-steel-500">
                  Linked shipment: <Link href={`/shipments/${order.shipmentId}`} className="font-bold text-brand-600 hover:underline">{order.shipmentId}</Link>
                </p>
              )}
            </Panel>
            <Panel title="Reference">
              <ReferenceBadge value={order.orderNumber} />
            </Panel>
          </div>
        </div>
      </div>
    </>
  );
}