"use client";

import { use } from "react";
import { toast } from "sonner";
import { ArrowLeft, FastForward, ShieldOff } from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import { adminStore } from "@/lib/admin-store";
import { countryFlag, countryName, STAGE_META, PHASES } from "@globex/contracts";
import { formatDateEAT, formatWeight } from "@globex/shared";
import { Button, ButtonLink } from "@globex/ui";
import { Alert, EmptyState } from "@globex/ui";
import { Panel, KeyValueList, ReferenceBadge } from "@globex/ui";
import { shipmentStatusChip, StageChip } from "@globex/ui";
import { TrackingTimeline } from "@globex/ui";
import { CurrencyAmount } from "@globex/ui";
import { TaskHeader } from "../../task-header";

export default function ShipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { shipments, invoices } = useAdmin();
  const shipment = shipments.find((s) => s.id === id || s.trackingNumber === id);

  if (!shipment) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState
          title="Shipment not found"
          body="It may have been archived or the reference is wrong."
          action={<ButtonLink href="/shipments">Back to shipments</ButtonLink>}
        />
      </div>
    );
  }

  const invoice = invoices.find((i) => i.referenceId === shipment.id || i.id === shipment.invoiceId);
  const nextStageIdx = shipment.currentStage === "DELIVERED" ? -1 : PHASES.length;

  return (
    <>
      <TaskHeader
        title="Shipment"
        highlight={shipment.trackingNumber}
        subtitle={`${shipment.mode} · ${countryFlag(shipment.originCountry)} ${countryName(shipment.originCountry)} → ${countryFlag(shipment.destinationCountry)} ${countryName(shipment.destinationCountry)}`}
        action={<ButtonLink href="/shipments" variant="secondary"><ArrowLeft className="size-4" aria-hidden /> All shipments</ButtonLink>}
      />
      <div className="space-y-6 px-4 py-6 sm:px-6">
        {shipment.exception && (
          <Alert tone="warning" title={`${shipment.exception} — ${shipment.exceptionReason ?? "needs attention"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-steel-500">Update the shipment when the hold is resolved.</span>
              <Button
                size="sm"
                onClick={() => {
                  adminStore.clearHold(shipment.id);
                  toast.success("Hold cleared", { description: `${shipment.trackingNumber} is back on the normal flow.` });
                }}
              >
                <ShieldOff className="size-4" aria-hidden /> Clear hold
              </Button>
            </div>
          </Alert>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Panel title="Live timeline" icon={<FastForward className="size-4" aria-hidden />}>
              <TrackingTimeline shipment={shipment} />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-steel-100 pt-4">
                <span className="text-xs text-steel-500">
                  {shipmentStatusChip(shipment.currentStage, shipment.exception, shipment.mode)} · {STAGE_META[shipment.currentStage].label}
                </span>
                {nextStageIdx >= 0 && shipment.currentStage !== "DELIVERED" && (
                  <Button
                    size="sm"
                    onClick={() => {
                      adminStore.advanceShipment(shipment.id);
                      toast.success("Stage advanced");
                    }}
                  >
                    Advance to next stage
                  </Button>
                )}
              </div>
            </Panel>

            <Panel title="Packages & charges">
              <ul className="space-y-3">
                {shipment.packages.map((p) => (
                  <li key={p.id} className="rounded-input border border-steel-100 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy-900">{p.description}</span>
                      <span className="tnum text-xs font-bold text-steel-500">{formatWeight(p.weightKg)}</span>
                    </div>
                    <p className="mt-1 text-xs text-steel-500">
                      Declared value <CurrencyAmount usdCents={p.declaredValueUsdCents} size="sm" showEquivalent={false} />
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between border-t border-steel-100 pt-4">
                <span className="text-sm font-extrabold text-navy-900">Total</span>
                <CurrencyAmount usdCents={shipment.totalUsdCents} size="lg" />
              </div>
              <p className="mt-2 text-xs text-steel-500">
                {shipment.fulfilment === "HOME_DELIVERY" ? "Home delivery fee included." : "Warehouse collection — no delivery fee."}
                {invoice && invoice.status !== "PAID" ? " · Invoice unpaid." : " · Paid."}
              </p>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Parties" icon={<ReferenceBadge value={shipment.trackingNumber} />}>
              <KeyValueList
                rows={[
                  { label: "Sender", value: `${shipment.sender.name} · ${shipment.sender.city}, ${shipment.sender.countryCode}` },
                  { label: "Receiver", value: `${shipment.receiver.name} · ${shipment.receiver.city}, ${shipment.receiver.countryCode}` },
                  { label: "Fulfilment", value: shipment.fulfilment === "HOME_DELIVERY" ? "Home delivery" : "Warehouse collection" },
                  { label: "Insurance", value: shipment.insurance ? "Covered" : "Not covered" },
                ]}
              />
            </Panel>

            <Panel title="Timing">
              <KeyValueList
                rows={[
                  { label: "Created", value: formatDateEAT(shipment.createdAt) },
                  { label: "ETA", value: formatDateEAT(shipment.eta) },
                  { label: "Documents", value: `${shipment.documents.length} uploaded` },
                ]}
              />
            </Panel>

            <div className="rounded-card bg-white p-4 shadow-1">
              <p className="text-xs font-bold text-steel-500">Current stage</p>
              <div className="mt-2 flex items-center gap-2">
                <StageChip stage={shipment.currentStage} mode={shipment.mode} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}