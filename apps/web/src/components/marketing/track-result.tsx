"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BellRing, CalendarClock, MapPin, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { formatDateEAT, formatDateTimeEAT, timeAgo } from "@/lib/utils";
import { useGlobex } from "@/lib/hooks";
import { findShipmentByTracking } from "@/lib/store";
import { STAGE_META } from "@/lib/contracts";
import { DEMO_TRACKING_NUMBER } from "@/lib/demo-data";
import { Button, ButtonLink } from "@/design-system/button";
import { Alert, EmptyState } from "@/design-system/feedback";
import { Panel, ReferenceBadge } from "@/design-system/panel";
import { ExceptionChip, StageChip } from "@/design-system/chip";
import { TrackingTimeline } from "@/design-system/timeline";

/** Public tracking result — stages only, never personal data (privacy by design). */
export function TrackResult({ number }: { number: string }) {
  const state = useGlobex();
  const shipment = findShipmentByTracking(state, number);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    try {
      setSubscribed(window.localStorage.getItem(`globex-track-alerts-${number.toUpperCase()}`) === "1");
    } catch { /* private mode */ }
  }, [number]);

  if (!shipment) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<Search className="size-7" aria-hidden />}
          title={`No shipment found for “${number.toUpperCase()}”`}
          body="Check the reference and try again. Globex shipment references look like GLX-XXXXXXX and appear on your booking confirmation email."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/track" variant="outline">Try Another Number</ButtonLink>
              <ButtonLink href={`/track/${DEMO_TRACKING_NUMBER}`} variant="ghost">View Demo Shipment</ButtonLink>
            </div>
          }
        />
        <p className="mt-4 text-center text-xs text-steel-500">
          Just booked? References activate within a few minutes. Still stuck? <Link href="/contact" className="font-bold text-sea-500 underline-offset-2 hover:underline">Contact support</Link>.
        </p>
      </div>
    );
  }

  const lastEvent = shipment.events[shipment.events.length - 1];
  const meta = STAGE_META[shipment.currentStage];
  const delivered = shipment.currentStage === "DELIVERED";

  const subscribe = () => {
    try {
      window.localStorage.setItem(`globex-track-alerts-${number.toUpperCase()}`, "1");
    } catch { /* private mode */ }
    setSubscribed(true);
    toast.success("Alerts on for this shipment", { description: "Stage changes will appear in your notification centre." });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <Panel
          title="Shipment status"
          icon={<MapPin className="size-4" aria-hidden />}
          action={<StageChip stage={shipment.currentStage} mode={shipment.mode} />}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ReferenceBadge value={shipment.trackingNumber} />
              {shipment.exception && <ExceptionChip exception={shipment.exception} />}
            </div>

            {shipment.exception && (
              <Alert tone={shipment.exception === "HELD" ? "warning" : "danger"} title="This shipment needs attention">
                <p>{shipment.exceptionReason ?? "Our team is working on an exception for this shipment."}</p>
                <p className="mt-1.5 font-bold">
                  Next step:{" "}
                  {shipment.exception === "HELD"
                    ? "the account holder should upload the requested document from the shipment page."
                    : "our support team will contact the account holder with the next step."}
                </p>
              </Alert>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-input bg-sea-100/70 p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-steel-500 uppercase"><CalendarClock className="size-3.5" aria-hidden /> {delivered ? "Delivered" : "Estimated arrival"}</p>
                <p className="mt-1 text-sm font-extrabold text-navy-900">{formatDateEAT(delivered ? lastEvent.occurredAt : shipment.eta)}</p>
              </div>
              <div className="rounded-input bg-sea-100/70 p-3.5">
                <p className="text-[11px] font-bold tracking-wide text-steel-500 uppercase">Route</p>
                <p className="mt-1 text-sm font-extrabold text-navy-900">{shipment.originCountry} → {shipment.destinationCountry} · {shipment.mode === "AIR" ? "Air" : "Sea"}</p>
              </div>
              <div className="rounded-input bg-sea-100/70 p-3.5">
                <p className="text-[11px] font-bold tracking-wide text-steel-500 uppercase">Last update</p>
                <p className="mt-1 text-sm font-extrabold text-navy-900">{timeAgo(lastEvent.occurredAt)}</p>
              </div>
            </div>

            <div aria-live="polite">
              <TrackingTimeline shipment={shipment} />
            </div>
          </div>
        </Panel>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-card bg-white p-5 shadow-1">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-navy-900">
            <BellRing className="size-4 text-brand-600" aria-hidden /> Get stage alerts
          </h3>
          <p className="mt-1.5 text-xs text-steel-500">Be notified at every stage change — no need to keep checking this page.</p>
          <Button className="mt-3 w-full" variant={subscribed ? "secondary" : "primary"} disabled={subscribed} onClick={subscribe}>
            {subscribed ? "Alerts are on ✓" : "Subscribe to Alerts"}
          </Button>
        </div>
        <div className="rounded-card bg-white p-5 shadow-1">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-navy-900">
            <ShieldCheck className="size-4 text-success-600" aria-hidden /> Privacy on public tracking
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-steel-500">
            This page shows stages only — never names, addresses or contents. Full details are visible to the account holder after login.
          </p>
          <p className="mt-3 text-xs text-steel-500">
            Last event: {formatDateTimeEAT(lastEvent.occurredAt)} · phase: {meta.phase}
          </p>
        </div>
        <ButtonLink href="/track" variant="outline" className="w-full">Track Another Shipment</ButtonLink>
      </aside>
    </motion.div>
  );
}