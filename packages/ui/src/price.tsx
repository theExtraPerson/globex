"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { Info } from "lucide-react";
import { cn, convertMinor, formatMoney, FX_AS_OF, USD_TO_UGX, type Currency } from "@globex/shared";
import { useCurrency } from "./currency";
import type { QuoteLine } from "@globex/contracts";

/** Money in the customer's chosen currency, with the UGX equivalent and rate disclosure. */
export function CurrencyAmount({
  usdCents,
  className,
  showEquivalent = true,
  size = "md",
}: {
  usdCents: number;
  className?: string;
  showEquivalent?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const currency = useCurrency();
  const primary = formatMoney(convertMinor(usdCents, currency), currency);
  const secondary = currency === "USD" ? `≈ ${formatMoney(convertMinor(usdCents, "UGX"), "UGX")}` : `≈ ${formatMoney(usdCents, "USD")}`;
  return (
    <span className={cn("tnum inline-flex flex-col items-end leading-tight", className)}>
      <span
        className={cn(
          "font-extrabold text-navy-900",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-xl",
          size === "xl" && "text-3xl",
        )}
      >
        {primary}
      </span>
      {showEquivalent && <span className="text-[11px] font-semibold text-steel-500">{secondary}</span>}
    </span>
  );
}

export function FxNote({ className }: { className?: string }) {
  return (
    <p className={cn("text-[11px] text-steel-400", className)}>
      Rate: 1 USD = {USD_TO_UGX.toLocaleString()} UGX · as of {FX_AS_OF}. Rate locked at quote and payment.
    </p>
  );
}

function AnimatedTotal({ usdCents, currency }: { usdCents: number; currency: Currency }) {
  const reduce = useReducedMotion();
  const target = convertMinor(usdCents, currency);
  const [display, setDisplay] = useState(target);
  const prev = useRef(target);

  useEffect(() => {
    if (reduce) {
      setDisplay(target);
      prev.current = target;
      return;
    }
    const controls = animate(prev.current, target, {
      duration: 0.4,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    prev.current = target;
    return () => controls.stop();
  }, [target, reduce]);

  return <span className="tnum text-2xl font-extrabold text-brand-600">{formatMoney(display, currency)}</span>;
}

export function PriceBreakdown({
  lines,
  totalUsdCents,
  totalLabel = "Total",
  estimate,
  footer,
}: {
  lines: QuoteLine[];
  totalUsdCents: number;
  totalLabel?: string;
  estimate?: boolean;
  footer?: React.ReactNode;
}) {
  const currency = useCurrency();
  return (
    <div>
      <ul className="divide-y divide-steel-100">
        {lines.map((line) => (
          <li key={line.label} className="flex items-start justify-between gap-3 py-2.5 text-sm">
            <span className="flex items-center gap-1.5 text-steel-500">
              {line.label}
              {line.estimate && (
                <span className="rounded bg-warning-100 px-1.5 py-0.5 text-[10px] font-bold text-warning-600">estimate</span>
              )}
              {line.hint && (
                <span className="group relative inline-flex" tabIndex={0} aria-label={line.hint}>
                  <Info className="size-3.5 text-steel-400" aria-hidden />
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 w-52 -translate-x-1/2 rounded-input bg-navy-900 px-3 py-2 text-xs font-medium text-white opacity-0 shadow-3 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                    {line.hint}
                  </span>
                </span>
              )}
            </span>
            <CurrencyAmount usdCents={line.usdCents} size="sm" showEquivalent={false} />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between rounded-input bg-brand-100 px-3.5 py-3">
        <span className="text-sm font-extrabold text-navy-900">
          {totalLabel}
          {estimate && <span className="ml-1.5 rounded bg-warning-100 px-1.5 py-0.5 text-[10px] font-bold text-warning-600">estimate</span>}
        </span>
        <AnimatedTotal usdCents={totalUsdCents} currency={currency} />
      </div>
      {estimate && (
        <p className="mt-2 text-xs text-steel-500">
          Final charges are trued up after actual weighing and customs assessment. Any difference is invoiced or credited — never silently charged.
        </p>
      )}
      <FxNote className="mt-2" />
      {footer}
    </div>
  );
}