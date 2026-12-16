"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn, formatDateTimeEAT } from "@globex/shared";
import { PHASES, STAGES, STAGE_META, type Shipment, type Stage } from "@globex/contracts";
import { STAGE_ICONS } from "./chip";

/**
 * 10-stage tracking timeline grouped into 4 phases (guide A7, fix #2).
 * Desktop: full vertical timeline with phase groups. Mobile: current phase expanded,
 * other phases collapsed to a one-line summary.
 */
export function TrackingTimeline({ shipment }: { shipment: Shipment }) {
  const reduce = useReducedMotion();
  const currentIdx = STAGES.indexOf(shipment.currentStage);
  const currentPhase = STAGE_META[shipment.currentStage].phase;
  const [openPhase, setOpenPhase] = useState<string | null>(null);
  const eventByStage = new Map(shipment.events.map((e) => [e.stage, e]));

  return (
    <div className="space-y-5">
      {PHASES.map((phase) => {
        const stages = STAGES.filter((s) => STAGE_META[s].phase === phase);
        const phaseDone = stages.every((s) => STAGES.indexOf(s) < currentIdx);
        const isCurrent = phase === currentPhase;
        const expanded = openPhase ? openPhase === phase : isCurrent || !phaseDone;
        const firstIdx = STAGES.indexOf(stages[0]!);
        const lastIdx = STAGES.indexOf(stages[stages.length - 1]!);
        const summary = phaseDone ? "Complete" : isCurrent ? "In progress" : firstIdx > currentIdx ? "Pending" : "Complete";

        return (
          <section key={phase} aria-label={`${phase} phase`}>
            <button
              type="button"
              onClick={() => setOpenPhase(openPhase === phase ? null : phase)}
              aria-expanded={expanded}
              className="flex w-full items-center justify-between gap-2 rounded-input px-1 py-1 text-left"
            >
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    "size-2.5 rounded-full",
                    phaseDone ? "bg-success-600" : isCurrent ? "bg-brand-500 animate-pulse-soft" : "bg-steel-200",
                  )}
                  aria-hidden
                />
                <span className="text-sm font-extrabold text-navy-900">{phase}</span>
                <span className={cn("text-xs font-bold", phaseDone ? "text-success-600" : isCurrent ? "text-brand-600" : "text-steel-400")}>
                  · {summary}
                </span>
              </span>
              <ChevronDown className={cn("size-4 text-steel-400 transition-transform sm:hidden", expanded && "rotate-180")} aria-hidden />
            </button>

            <div className={cn("mt-1", !expanded && "hidden sm:block")}>
              <ol className="relative ml-4 space-y-0 border-l-2 border-steel-100 pl-6">
                {stages.map((stage, i) => {
                  const idx = STAGES.indexOf(stage);
                  const state = idx < currentIdx ? "done" : idx === currentIdx ? "active" : "pending";
                  const event = eventByStage.get(stage);
                  const meta = STAGE_META[stage];
                  return (
                    <motion.li
                      key={stage}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ delay: reduce ? 0 : (firstIdx + i) * 0.06, duration: 0.24, ease: "easeOut" }}
                      aria-current={state === "active" ? "step" : undefined}
                      className="relative pb-5 last:pb-1"
                    >
                      <span
                        className={cn(
                          "absolute -left-[37px] flex size-6 items-center justify-center rounded-full border-2 bg-white",
                          state === "done" && "border-success-600 bg-success-600 text-white",
                          state === "active" && "border-brand-500 bg-brand-500 text-white animate-pulse-soft",
                          state === "pending" && "border-steel-200 text-steel-400",
                        )}
                        aria-hidden
                      >
                        {state === "done" ? (
                          <svg viewBox="0 0 12 12" className="size-3" fill="none"><path d="M2 6.5 4.5 9 10 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        ) : (
                          <span className="[&>svg]:size-3.5">{STAGE_ICONS[stage]}</span>
                        )}
                      </span>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p className={cn("text-sm font-bold", state === "pending" ? "text-steel-400" : "text-navy-900")}>{meta.label}</p>
                        <p className="tnum text-xs text-steel-500">
                          {event ? formatDateTimeEAT(event.occurredAt) : state === "active" ? "Current stage" : "Pending"}
                        </p>
                      </div>
                      {event?.note && <p className="mt-0.5 text-xs text-steel-500">{event.note}</p>}
                      {state === "active" && shipment.exception && shipment.exceptionReason && (
                        <p className="mt-1 rounded-input bg-warning-100 px-2.5 py-1.5 text-xs font-semibold text-warning-600">
                          {shipment.exceptionReason}
                        </p>
                      )}
                      {idx === lastIdx && phase === "Handover" && state !== "done" && (
                        <p className="mt-0.5 text-xs text-steel-400">Estimated {formatDateTimeEAT(shipment.eta)}</p>
                      )}
                    </motion.li>
                  );
                })}
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Compact 5-dot progress used on dashboard cards. */
export function MiniTimeline({ stage }: { stage: Stage }) {
  const idx = STAGES.indexOf(stage);
  const dots = [0, 2, 5, 7, 9];
  const labels = ["Booked", "Received", "In transit", "Customs", "Delivered"];
  return (
    <div className="flex items-center" aria-label={`Progress: ${STAGE_META[stage].label}`}>
      {dots.map((d, i) => (
        <div key={d} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[9px] font-bold",
                d < idx ? "bg-success-600 text-white" : d === idx ? "bg-brand-500 text-white" : d <= idx ? "bg-brand-500 text-white" : "bg-steel-200 text-white",
              )}
              aria-hidden
            >
              {d <= idx ? "✓" : ""}
            </span>
            <span className={cn("text-[10px] font-semibold whitespace-nowrap", d <= idx ? "text-navy-900" : "text-steel-400")}>{labels[i]}</span>
          </div>
          {i < dots.length - 1 && <span className={cn("mx-1 mb-4 h-0.5 flex-1", d < idx ? "bg-success-600" : "bg-steel-200")} aria-hidden />}
        </div>
      ))}
    </div>
  );
}