"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@globex/shared";

/** Card with the signature navy title bar from the mockups. */
export function Panel({
  title,
  icon,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-card bg-white shadow-1", className)}>
      {title && (
        <header className="navy-panel flex items-center justify-between gap-3 px-4 py-3 text-white">
          <h2 className="flex items-center gap-2 text-sm font-extrabold">
            {icon}
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function KeyValueList({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-steel-100">
      {rows.map((r) => (
        <div key={r.label} className="flex items-start justify-between gap-4 py-2.5 text-sm">
          <dt className="shrink-0 font-semibold text-steel-500">{r.label}</dt>
          <dd className="text-right font-bold text-navy-900">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Sticky summary beside forms on desktop; callers wrap it in a bottom sheet on mobile. */
export function SummaryPanel({ title, icon, children, className }: { title: string; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <aside className={cn("lg:sticky lg:top-24", className)}>
      <Panel title={title} icon={icon}>
        {children}
      </Panel>
    </aside>
  );
}

export function ReferenceBadge({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Reference copied", { description: value });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy — select the reference manually.");
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      title="Copy reference"
      className={cn(
        "tnum inline-flex items-center gap-2 rounded-input bg-brand-100 px-3 py-1.5 text-sm font-extrabold tracking-wide text-brand-700 transition-colors hover:bg-brand-500 hover:text-white",
        className,
      )}
    >
      {value}
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span className="sr-only">Copy reference {value}</span>
    </button>
  );
}

export function Avatar({ name, src, size = "md", className }: { name: string; src?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-sea-100 font-extrabold text-navy-900",
        size === "sm" && "size-8 text-xs",
        size === "md" && "size-11 text-sm",
        size === "lg" && "size-20 text-xl",
        className,
      )}
      aria-hidden
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initials || <UserIcon className="size-1/2" />
      )}
    </span>
  );
}