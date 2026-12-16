"use client";

import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft, CreditCard, FileText, MapPin, MessageSquare, Package, ShieldCheck, Truck,
} from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store, invoiceById } from "@/lib/store";
import { countryFlag, countryName, type ShipmentDocument } from "@/lib/contracts";
import { formatDateEAT, formatDateTimeEAT, formatWeight } from "@/lib/utils";
import { ButtonLink } from "@/design-system/button";
import { Alert, EmptyState } from "@/design-system/feedback";
import { Panel, KeyValueList, ReferenceBadge } from "@/design-system/panel";
import { shipmentStatusChip } from "@/design-system/chip";
import { TrackingTimeline } from "@/design-system/timeline";
import { CurrencyAmount } from "@/design-system/price";
import { FileUploader } from "@/design-system/uploader";
import { TaskHeader } from "@/components/shell/page-hero";

export function ShipmentDetailClient({ id }: { id: string }) {
  const state = useGlobex();
  const shipment = state.shipments.find((s) => s.id === id || s.trackingNumber === id);

  if (!shipment) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState
          icon={<Package className="size-7" aria-hidden />}
          title="Shipment not found"
          body="This booking may have been removed, or the link is wrong."
          action={<ButtonLink href="/app/shipments">Back to My Shipments</ButtonLink>}
        />
      </div>
    );
  }

  const invoice = shipment.invoiceId ? invoiceById(state, shipment.invoiceId) : undefined;
  const lastEvent = shipment.events[shipment.events.length - 1];
  const held = shipment.exception === "HELD";

  const addDoc = (doc: ShipmentDocument) => {
    store.uploadDocument(shipment.id, doc);
    if (doc.kind === "invoice" && held) {
      toast.success("Invoice received — customs hold released", {
        description: "Our clearing team will resume processing shortly.",
      });
    } else {
      toast.success(`${doc.name} attached to ${shipment.trackingNumber}`);
    }
  };

  return (
    <>
      <TaskHeader
        title="Shipment"
        highlight={shipment.trackingNumber}
        subtitle={`${countryFlag(shipment.originCountry)} ${countryName(shipment.originCountry)} → ${countryFlag(shipment.destinationCountry)} ${countryName(shipment.destinationCountry)} · ${shipment.mode === "AIR" ? "Air freight" : "Sea freight"}`}
        icon={<Truck />}
        action={
          <ButtonLink href="/app/shipments" variant="outline">
            <ArrowLeft className="size-4" aria-hidden /> All shipments
          </ButtonLink>
        }
      />

      <div className="space-y-6 px-4 py-6 sm:px-6">
        {/* Status strip */}
        <div className="flex flex-wrap items-center gap-3 rounded-card bg-white p-4 shadow-1">
          {shipmentStatusChip(shipment.currentStage, shipment.exception, shipment.mode)}
          <ReferenceBadge value={shipment.trackingNumber} />
          <span className="ml-auto text-xs font-bold text-steel-500">
            {shipment.currentStage === "DELIVERED"
              ? `Delivered ${formatDateEAT(shipment.eta)}`
              : `ETA ${formatDateEAT(shipment.eta)}`}
          </span>
        </div>

        {/* Exception banner with next step */}
        {shipment.exception && (
          <Alert tone={held ? "warning" : "danger"} title={held ? "Held at customs — action needed" : "Shipment exception"}>
            <p>{shipment.exceptionReason ?? "Our team is investigating. We will update this page as soon as we know more."}</p>
            {held && (
              <div className="mt-3 max-w-md">
                <FileUploader
                  kind="invoice"
                  label="Upload the commercial invoice"
                  hint="A clear photo or PDF of the purchase invoice lets us clear customs. JPG, PNG or PDF, max 5 MB."
                  accept="image/*,application/pdf"
                  onUploaded={addDoc}
                  maxFiles={2}
                />
              </div>
            )}
          </Alert>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            {/* Live timeline */}
            <Panel title="Tracking timeline" icon={<Truck className="size-4" aria-hidden />}>
              <div aria-live="polite">
                <TrackingTimeline shipment={shipment} />
              </div>
              <p className="mt-4 text-xs text-steel-500">
                Last update: {lastEvent ? formatDateTimeEAT(lastEvent.occurredAt) : "—"} · times shown in EAT (Uganda).
              </p>
            </Panel>

            {/* Map placeholder — honest about capability */}
            <Panel title="Route" icon={<MapPin className="size-4" aria-hidden />}>
              <div className="flex h-40 items-center justify-center rounded-input bg-sea-100/60 text-center">
                <div>
                  <p className="text-sm font-extrabold text-navy-900">
                    {countryFlag(shipment.originCountry)} {countryName(shipment.originCountry)} → {countryFlag(shipment.destinationCountry)} {countryName(shipment.destinationCountry)}
                  </p>
                  <p className="mt-1 text-xs text-steel-500">Live map view is coming soon — the timeline above is the source of truth.</p>
                </div>
              </div>
            </Panel>

            {/* Packages */}
            <Panel title={`Packages (${shipment.packages.length})`} icon={<Package className="size-4" aria-hidden />}>
              <ul className="divide-y divide-steel-100">
                {shipment.packages.map((p, i) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-900">Package {i + 1} — {p.description}</p>
                      <p className="text-xs text-steel-500">
                        {formatWeight(p.weightKg)}
                        {p.lengthCm ? ` · ${p.lengthCm}×${p.widthCm}×${p.heightCm} cm` : ""}
                      </p>
                    </div>
                    <CurrencyAmount usdCents={p.declaredValueUsdCents} size="sm" showEquivalent={false} />
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-steel-500">Declared values shown. Total chargeable weight {formatWeight(shipment.totalWeightKg)}.</p>
            </Panel>

            {/* Documents */}
            <Panel title="Documents & photos" icon={<FileText className="size-4" aria-hidden />}>
              {shipment.documents.length > 0 ? (
                <ul className="mb-4 divide-y divide-steel-100">
                  {shipment.documents.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="size-4 shrink-0 text-sea-500" aria-hidden />
                        <span className="truncate text-sm font-bold text-navy-900">{d.name}</span>
                        <span className="shrink-0 rounded-full bg-sea-100 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-sea-500 uppercase">{d.kind}</span>
                      </span>
                      <span className="shrink-0 text-xs text-steel-500">{d.sizeKb} KB · {formatDateEAT(d.uploadedAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-4 text-sm text-steel-500">No documents attached yet.</p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <FileUploader
                  kind="photo"
                  label="Add package photos"
                  hint="Camera or gallery — we compress automatically. Max 5 MB each."
                  accept="image/*"
                  capture
                  onUploaded={addDoc}
                />
                <FileUploader
                  kind="document"
                  label="Add a document"
                  hint="Invoice, packing list or permit. JPG, PNG or PDF, max 5 MB."
                  accept="image/*,application/pdf"
                  onUploaded={addDoc}
                />
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            {/* Charges */}
            <Panel title="Charges" icon={<CreditCard className="size-4" aria-hidden />}>
              <KeyValueList
                rows={[
                  { label: "Freight & services", value: <CurrencyAmount usdCents={shipment.totalUsdCents} size="sm" showEquivalent={false} /> },
                  { label: "Insurance", value: shipment.insurance ? "Included (3% of declared value)" : "Not included" },
                  {
                    label: "Payment",
                    value: shipment.paid ? (
                      <span className="font-extrabold text-success">Paid</span>
                    ) : (
                      <span className="font-extrabold text-warning">Due</span>
                    ),
                  },
                ]}
              />
              {!shipment.paid && invoice && (
                <ButtonLink href={`/app/pay/${invoice.id}`} className="mt-4 w-full">
                  <CreditCard className="size-4" aria-hidden /> Pay {invoice.invoiceNumber}
                </ButtonLink>
              )}
              {shipment.paid && invoice && (
                <Link href="/app/payments" className="mt-3 block text-center text-xs font-bold text-sea-500 hover:underline">
                  View receipt in Payments
                </Link>
              )}
            </Panel>

            {/* Parties */}
            <Panel title="Sender & receiver" icon={<ShieldCheck className="size-4" aria-hidden />}>
              <KeyValueList
                rows={[
                  { label: "Sender", value: <span>{shipment.sender.name}<br /><span className="text-xs text-steel-500">{shipment.sender.city}, {countryName(shipment.sender.countryCode)} · {shipment.sender.phone}</span></span> },
                  { label: "Receiver", value: <span>{shipment.receiver.name}<br /><span className="text-xs text-steel-500">{shipment.receiver.city}, {countryName(shipment.receiver.countryCode)} · {shipment.receiver.phone}</span></span> },
                  {
                    label: "Handover",
                    value: shipment.fulfilment === "HOME_DELIVERY" ? "Home delivery (Kampala)" : "Warehouse collection (Kampala)",
                  },
                ]}
              />
            </Panel>

            {/* Messages / support */}
            <div className="navy-panel rounded-card p-6 text-white shadow-2">
              <MessageSquare className="size-6 text-brand-500" aria-hidden />
              <h2 className="mt-3 text-base font-extrabold">Questions about this shipment?</h2>
              <p className="mt-1 text-sm text-white/80">Open a ticket and reference {shipment.trackingNumber} — we reply within 4 business hours.</p>
              <ButtonLink href={`/app/support/new?shipment=${shipment.id}`} className="mt-4 w-full">
                Message support
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}