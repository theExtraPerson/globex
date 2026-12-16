"use client";

import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@globex/shared";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "destructive" | "navy";
type Size = "sm" | "md" | "lg";

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-bold rounded-input transition-all duration-150",
    "active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none",
    size === "sm" && "h-9 px-3.5 text-sm",
    size === "md" && "h-11 px-5 text-sm",
    size === "lg" && "h-13 px-7 text-base",
    variant === "primary" && "brand-gradient text-white shadow-2 hover:shadow-3 hover:brightness-105",
    variant === "secondary" && "bg-navy-900 text-white hover:bg-navy-700 shadow-1",
    variant === "outline" && "border-2 border-navy-900 text-navy-900 bg-white hover:bg-sea-100",
    variant === "ghost" && "text-navy-900 hover:bg-sea-100",
    variant === "destructive" && "bg-danger-600 text-white hover:bg-danger-600/90",
    variant === "navy" && "navy-panel text-white hover:brightness-110 shadow-1",
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button ref={ref} className={buttonClasses(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
} & Omit<React.ComponentProps<typeof Link>, "href" | "className">) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-input text-navy-900 transition-colors hover:bg-sea-100 active:scale-95 disabled:opacity-50",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}