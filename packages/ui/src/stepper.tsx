"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "@globex/shared";

export type StepState = "done" | "active" | "pending" | "failed";

export interface StepDef {
  id: string;
  label: string;
  hint?: string;
}

export function stepStates(current: number, steps: StepDef[], failedStep?: number): StepState[] {
  return steps.map((_, i) => {
    if (failedStep === i) return "failed";
    if (i < current) return "done";
    if (i === current) return "active";
    return "pending";
  });
}

/** Horizontal stepper (desktop) that collapses to a compact progress line on mobile. */
export function Stepper({ steps, current, failedStep }: { steps: StepDef[]; current: number; failedStep?: number }) {
  const reduce = useReducedMotion();
  const states = stepStates(current, steps, failedStep);
  const pct = (current / (steps.length - 1)) * 100;

  return (
    <nav aria-label="Progress">
      {/* Mobile compact */}
      <div className="sm:hidden">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-extrabold text-navy-900">
            Step {Math.min(current + 1, steps.length)} of {steps.length}
          </p>
          <p className="text-xs font-bold text-brand-600">{steps[Math.min(current, steps.length - 1)]?.label}</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-steel-100">
          <motion.div
            className="brand-gradient h-full rounded-full"
            initial={false}
            animate={{ width: `${Math.max(6, pct)}%` }}
            transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Desktop full */}
      <ol className="hidden sm:flex sm:items-start">
        {steps.map((step, i) => {
          const state = states[i]!;
          return (
            <li key={step.id} className="relative flex-1" aria-current={state === "active" ? "step" : undefined}>
              {i > 0 && (
                <span className="absolute left-[calc(-50%+20px)] right-[calc(50%+20px)] top-4 h-0.5 bg-steel-200" aria-hidden>
                  <motion.span
                    className={cn("block h-full", state === "pending" ? "bg-transparent" : "bg-success-600")}
                    initial={false}
                    animate={{ scaleX: state === "pending" ? 0 : 1 }}
                    style={{ originX: 0 }}
                    transition={{ duration: reduce ? 0 : 0.3, ease: "easeOut" }}
                  />
                </span>
              )}
              <div className="relative flex flex-col items-center gap-1.5 text-center">
                <motion.span
                  initial={false}
                  animate={state === "active" && !reduce ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-colors",
                    state === "done" && "border-success-600 bg-success-600 text-white",
                    state === "active" && "border-brand-500 bg-brand-500 text-white animate-pulse-soft",
                    state === "pending" && "border-steel-200 bg-white text-steel-400",
                    state === "failed" && "border-danger-600 bg-danger-600 text-white",
                  )}
                >
                  {state === "done" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : state === "failed" ? <X className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
                </motion.span>
                <span className={cn("text-xs font-bold", state === "active" ? "text-brand-600" : state === "pending" ? "text-steel-400" : "text-navy-900")}>
                  {step.label}
                </span>
                <span className="sr-only">— {state}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}