"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle, Box, CheckCircle2, ClipboardList, Clock, FileText, Flag, MapPin,
  Package, Plane, Route, Scale, Ship, Warehouse, XCircle,
} from "lucide-react";
import { cn } from "@globex/shared";
import { STAGE_META, type ExceptionStatus, type Stage } from "@globex/contracts";

export type ChipTone = "info" | "accent" | "success" | "warning" | "danger" | "neutral";

const chipTones: Record<ChipTone, string> = {
  info: "bg-sea-100 text-navy-800",
  accent: "bg-brand-100 text-brand-700",
  success: "bg-success-100 text-success-600",
  warning: "bg-warning-100 text-warning-600",
  danger: "bg-danger-100 text-danger-600",
  neutral: "bg-steel-100 text-steel-500",
};

export function StatusChip({ tone, icon, children, className }: { tone: ChipTone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap", chipTones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

export const STAGE_ICONS: Record<Stage, ReactNode> = {
  BOOKING_RECEIVED: <ClipboardList className="size-4" aria-hidden />,
  RECEIVED_AT_WAREHOUSE: <Warehouse className="size-4" aria-hidden />,
  WEIGHED_AND_REGISTERED: <Scale className="size-4" aria-hidden />,
  SHIPMENT_PREPARED: <Box className="size-4" aria-hidden />,
  DISPATCHED: <Plane className="size-4" aria-hidden />,
  IN_TRANSIT: <Route className="size-4" aria-hidden />,
  ARRIVED_IN_UGANDA: <MapPin className="size-4" aria-hidden />,
  CUSTOMS_CLEARANCE: <FileText className="size-4" aria-hidden />,
  READY_FOR_HANDOVER: <Package className="size-4" aria-hidden />,
  DELIVERED: <CheckCircle2 className="size-4" aria-hidden />,
};

export function StageChip({ stage, mode }: { stage: Stage; mode?: "AIR" | "SEA" }) {
  const meta = STAGE_META[stage];
  const icon = stage === "DISPATCHED" && mode === "SEA" ? <Ship className="size-4" aria-hidden /> : STAGE_ICONS[stage];
  return (
    <StatusChip tone={meta.tone} icon={icon}>
      {meta.label}
    </StatusChip>
  );
}

const exceptionMeta: Record<Exclude<ExceptionStatus, null>, { label: string; tone: ChipTone; icon: ReactNode }> = {
  HELD: { label: "Held at customs", tone: "warning", icon: <AlertTriangle className="size-4" aria-hidden /> },
  DELAYED: { label: "Delayed", tone: "warning", icon: <Clock className="size-4" aria-hidden /> },
  DAMAGED: { label: "Damaged", tone: "danger", icon: <XCircle className="size-4" aria-hidden /> },
  RETURNED: { label: "Returned", tone: "danger", icon: <Flag className="size-4" aria-hidden /> },
};

export function ExceptionChip({ exception }: { exception: Exclude<ExceptionStatus, null> }) {
  const meta = exceptionMeta[exception];
  return (
    <StatusChip tone={meta.tone} icon={meta.icon}>
      {meta.label}
    </StatusChip>
  );
}

export function shipmentStatusChip(stage: Stage, exception: ExceptionStatus, mode?: "AIR" | "SEA") {
  if (exception) return <ExceptionChip exception={exception} />;
  return <StageChip stage={stage} mode={mode} />;
}