"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@globex/shared";

export function CountUp({ value, format }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, { duration: 0.9, ease: "easeOut", onUpdate: (v) => setDisplay(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className="tnum">
      {format ? format(display) : display.toLocaleString()}
    </span>
  );
}

const gradients = {
  blue: "from-sea-500 to-navy-700",
  green: "from-emerald-500 to-green-700",
  orange: "from-brand-500 to-brand-700",
  purple: "from-violet-500 to-purple-800",
} as const;

export function StatCard({
  icon,
  label,
  value,
  sub,
  hue,
  href,
  onClick,
  format,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  sub?: string;
  hue: keyof typeof gradients;
  href?: string;
  onClick?: () => void;
  format?: (n: number) => string;
}) {
  const inner = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-white/20 text-white [&>svg]:size-5">{icon}</span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-bold text-white/85">{label}</span>
        <span className="block text-xl font-extrabold text-white">
          <CountUp value={value} format={format} />
        </span>
        {sub && <span className="block truncate text-[11px] font-semibold text-white/75">{sub}</span>}
      </span>
    </>
  );
  const classes = cn(
    "flex items-center gap-3 rounded-card bg-gradient-to-br p-4 shadow-2 transition-transform hover:-translate-y-0.5",
    gradients[hue],
  );
  if (href) {
    return (
      <a href={href} className={classes}>
        {inner}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(classes, "text-left")}>
        {inner}
      </button>
    );
  }
  return <div className={classes}>{inner}</div>;
}

/** Scroll/mount reveal used across app + marketing surfaces. */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  className,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}