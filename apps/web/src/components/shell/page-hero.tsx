import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Photographic navy banner for marketing pages (guide: heroes on marketing only). */
export function PageHero({
  title,
  highlight,
  subtitle,
  icon,
  image = "/assets/ships.jpg",
}: {
  title: string;
  highlight?: string;
  subtitle: string;
  icon?: ReactNode;
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-900">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        className="absolute inset-y-0 right-0 hidden h-full w-2/3 object-cover md:block"
        aria-hidden
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-900 via-navy-900/95 via-45% to-navy-900/20" aria-hidden />
      <div className="relative mx-auto flex max-w-7xl items-center gap-4 px-4 py-12 sm:px-6 sm:py-16">
        {icon && <span className="hidden size-14 shrink-0 items-center justify-center rounded-card bg-white/10 text-white sm:flex [&>svg]:size-7">{icon}</span>}
        <div>
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
            {title} {highlight && <span className="text-brand-500">{highlight}</span>}
          </h1>
          <p className="mt-2 max-w-xl text-sm font-semibold text-white/85 sm:text-base">{subtitle}</p>
        </div>
      </div>
      <svg viewBox="0 0 1440 24" className="relative block w-full text-brand-500" preserveAspectRatio="none" aria-hidden>
        <path d="M0,24 C360,0 720,24 1080,8 C1260,2 1380,8 1440,12 L1440,24 Z" fill="currentColor" />
      </svg>
    </section>
  );
}

/** Slim title band for task pages — no photo bulk (guide fix #13). */
export function TaskHeader({
  title,
  highlight,
  subtitle,
  icon,
  action,
}: {
  title: string;
  highlight?: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="navy-panel">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          {icon && <span className="flex size-11 shrink-0 items-center justify-center rounded-input bg-white/12 text-brand-500 [&>svg]:size-5">{icon}</span>}
          <div>
            <h1 className="text-xl font-extrabold text-white sm:text-2xl">
              {title} {highlight && <span className="text-brand-500">{highlight}</span>}
            </h1>
            {subtitle && <p className="text-xs font-semibold text-white/75 sm:text-sm">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, body, className }: { eyebrow?: string; title: string; body?: string; className?: string }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && <p className="text-xs font-extrabold tracking-[0.2em] text-brand-600 uppercase">{eyebrow}</p>}
      <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">{title}</h2>
      {body && <p className="mt-2 text-sm leading-relaxed text-steel-500 sm:text-base">{body}</p>}
    </div>
  );
}