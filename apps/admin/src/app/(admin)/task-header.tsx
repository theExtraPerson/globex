import type { ReactNode } from "react";

/** Slim navy title band for ops pages (shared ui has no shell header). */
export function TaskHeader({ title, highlight, subtitle, action }: { title: string; highlight?: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="navy-panel border-b border-white/10 px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white sm:text-2xl">
            {title} {highlight && <span className="text-brand-500">{highlight}</span>}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-white/70">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}