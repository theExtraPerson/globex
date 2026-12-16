"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ChevronDown, Info, Inbox, RefreshCw, X, XCircle } from "lucide-react";
import { cn } from "@globex/shared";
import { Button } from "./button";

type Tone = "info" | "success" | "warning" | "danger";

const toneStyles: Record<Tone, { box: string; icon: ReactNode }> = {
  info: { box: "bg-sea-100 text-navy-900 border-sea-500/30", icon: <Info className="size-5 shrink-0 text-sea-500" aria-hidden /> },
  success: { box: "bg-success-100 text-navy-900 border-success-600/30", icon: <CheckCircle2 className="size-5 shrink-0 text-success-600" aria-hidden /> },
  warning: { box: "bg-warning-100 text-navy-900 border-warning-600/30", icon: <AlertTriangle className="size-5 shrink-0 text-warning-600" aria-hidden /> },
  danger: { box: "bg-danger-100 text-navy-900 border-danger-600/30", icon: <XCircle className="size-5 shrink-0 text-danger-600" aria-hidden /> },
};

export function Alert({ tone = "info", title, children, className }: { tone?: Tone; title?: string; children: ReactNode; className?: string }) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex items-start gap-3 rounded-input border px-4 py-3 text-sm", toneStyles[tone].box, className)}>
      {toneStyles[tone].icon}
      <div>
        {title && <p className="font-bold">{title}</p>}
        <div className={cn(title && "mt-0.5", "text-ink/80")}>{children}</div>
      </div>
    </div>
  );
}

export function Banner({ tone = "info", children, onDismiss }: { tone?: Tone; children: ReactNode; onDismiss?: () => void }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 px-4 py-2 text-center text-xs font-semibold", toneStyles[tone].box)}>
      <span>{children}</span>
      {onDismiss && (
        <button onClick={onDismiss} aria-label="Dismiss" className="rounded p-0.5 hover:bg-white/40">
          <X className="size-3.5" aria-hidden />
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-input", className)} aria-hidden />;
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border-2 border-dashed border-steel-200 bg-white px-6 py-12 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-sea-100 text-sea-500">
        {icon ?? <Inbox className="size-7" aria-hidden />}
      </div>
      <h3 className="mt-4 text-base font-extrabold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-steel-500">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", body, onRetry }: { title?: string; body: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center rounded-card border-2 border-danger-600/20 bg-danger-100/40 px-6 py-12 text-center">
      <XCircle className="size-10 text-danger-600" aria-hidden />
      <h3 className="mt-3 text-base font-extrabold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-steel-500">{body}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" icon={<RefreshCw className="size-4" aria-hidden />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 w-full overflow-hidden rounded-full bg-steel-100">
      <div className="brand-gradient h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={onClose}
        >
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "max-h-[90vh] w-full overflow-auto rounded-t-card bg-white shadow-3 focus:outline-none sm:rounded-card",
              wide ? "sm:max-w-2xl" : "sm:max-w-md",
            )}
          >
            <div className="navy-panel sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 text-white">
              <h2 className="text-sm font-extrabold">{title}</h2>
              <button onClick={onClose} aria-label="Close dialog" className="rounded p-1 hover:bg-white/15">
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div role="tablist" className="flex gap-1 overflow-x-auto rounded-input bg-steel-100 p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={active === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold transition-colors",
            active === t.id ? "bg-white text-navy-900 shadow-1" : "text-steel-500 hover:text-navy-900",
          )}
        >
          {t.label}
          {typeof t.count === "number" && (
            <span className={cn("tnum rounded-full px-1.5 text-xs", active === t.id ? "bg-brand-100 text-brand-700" : "bg-steel-200 text-steel-500")}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-steel-100 rounded-card border border-steel-100 bg-white shadow-1">
      {items.map((item, i) => (
        <div key={i}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-navy-900 hover:bg-sea-100/50"
          >
            {item.q}
            <ChevronDown className={cn("size-4 shrink-0 text-brand-600 transition-transform", open === i && "rotate-180")} aria-hidden />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-4 text-sm leading-relaxed text-steel-500">{item.a}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}