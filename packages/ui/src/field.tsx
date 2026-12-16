"use client";

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Check, ChevronDown, Minus, Plus, Search } from "lucide-react";
import { cn } from "@globex/shared";
import { COUNTRIES } from "@globex/contracts";

const inputBase =
  "w-full h-11 rounded-input border-2 border-steel-200 bg-white px-3.5 text-sm text-ink placeholder:text-steel-400 transition-colors focus:border-brand-500 focus:outline-none disabled:bg-mist disabled:text-steel-400 aria-[invalid=true]:border-danger-600";

export function FieldShell({
  label,
  hint,
  error,
  required,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-bold text-navy-900">
        {label} {required && <span className="text-brand-600" aria-hidden>*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs font-semibold text-danger-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-steel-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  icon?: ReactNode;
  unit?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, icon, unit, className, id, required, ...rest },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell label={label} hint={hint} error={error} required={required} htmlFor={fieldId} className={className}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sea-500">{icon}</span>}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(inputBase, icon && "pl-10", unit && "pr-14")}
          {...rest}
        />
        {unit && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-steel-500">{unit}</span>
        )}
      </div>
    </FieldShell>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; error?: string }>(
  function Textarea({ label, hint, error, className, id, required, ...rest }, ref) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    return (
      <FieldShell label={label} hint={hint} error={error} required={required} htmlFor={fieldId} className={className}>
        <textarea
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(inputBase, "h-auto min-h-24 py-2.5")}
          {...rest}
        />
      </FieldShell>
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string; error?: string }>(
  function Select({ label, hint, error, className, id, required, children, ...rest }, ref) {
    const autoId = useId();
    const fieldId = id ?? autoId;
    return (
      <FieldShell label={label} hint={hint} error={error} required={required} htmlFor={fieldId} className={className}>
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={!!error}
            aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
            className={cn(inputBase, "appearance-none pr-10")}
            {...rest}
          >
            {children}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-steel-500" aria-hidden />
        </div>
      </FieldShell>
    );
  },
);

export function CountrySelect({
  label,
  value,
  onChange,
  error,
  required,
  id,
}: {
  label: string;
  value: string;
  onChange: (code: string) => void;
  error?: string;
  required?: boolean;
  id?: string;
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const selected = COUNTRIES.find((c) => c.code === value);
  const filtered = COUNTRIES.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <FieldShell label={label} error={error} required={required} htmlFor={fieldId}>
      <div className="relative">
        <button
          type="button"
          id={fieldId}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-invalid={!!error}
          onClick={() => setOpen((o) => !o)}
          className={cn(inputBase, "flex items-center justify-between text-left")}
        >
          <span className={cn("flex items-center gap-2", !selected && "text-steel-400")}>
            {selected ? (
              <>
                <span aria-hidden>{selected.flag}</span> {selected.name}
              </>
            ) : (
              "Select a country"
            )}
          </span>
          <ChevronDown className="size-4 text-steel-500" aria-hidden />
        </button>
        {open && (
          <div className="absolute z-30 mt-1 w-full rounded-input border-2 border-steel-200 bg-white shadow-3">
            <div className="flex items-center gap-2 border-b border-steel-100 px-3 py-2">
              <Search className="size-4 text-steel-400" aria-hidden />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search countries…"
                className="h-8 w-full text-sm focus:outline-none"
                aria-label="Search countries"
              />
            </div>
            <ul role="listbox" aria-label={label} className="max-h-52 overflow-auto py-1">
              {filtered.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={c.code === value}
                    onClick={() => {
                      onChange(c.code);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-sea-100",
                      c.code === value && "bg-brand-50 font-bold text-navy-900",
                    )}
                  >
                    <span aria-hidden>{c.flag}</span> {c.name}
                    {c.code === value && <Check className="ml-auto size-4 text-brand-600" aria-hidden />}
                  </button>
                </li>
              ))}
              {filtered.length === 0 && <li className="px-3 py-2 text-sm text-steel-500">No country matches “{query}”.</li>}
            </ul>
          </div>
        )}
      </div>
    </FieldShell>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  hint,
  id,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
  id?: string;
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        role="checkbox"
        id={fieldId}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
          checked ? "border-brand-500 bg-brand-500 text-white" : "border-steel-200 bg-white",
        )}
      >
        {checked && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
      </button>
      <label htmlFor={fieldId} className="cursor-pointer text-sm text-ink" onClick={() => onChange(!checked)}>
        {label}
        {hint && <span className="mt-0.5 block text-xs text-steel-500">{hint}</span>}
      </label>
    </div>
  );
}

export function Switch({
  label,
  checked,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="text-sm font-semibold text-ink">
        {label}
        {hint && <span className="block text-xs font-normal text-steel-500">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40",
          checked ? "bg-success-600" : "bg-steel-200",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-5 rounded-full bg-white shadow-1 transition-all",
            checked ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 50,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
}) {
  return (
    <div className="inline-flex items-center rounded-input border-2 border-steel-200 bg-white" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex size-10 items-center justify-center text-navy-900 hover:bg-sea-100 disabled:opacity-40"
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="tnum w-10 text-center text-sm font-bold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex size-10 items-center justify-center text-navy-900 hover:bg-sea-100 disabled:opacity-40"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function OtpInput({ length = 6, onComplete, error }: { length?: number; onComplete: (code: string) => void; error?: string }) {
  const [values, setValues] = useState<string[]>(Array(length).fill(""));
  const baseId = useId();

  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = values.map((old, idx) => (idx === i ? digit : old));
    setValues(next);
    if (digit && i < length - 1) {
      document.getElementById(`${baseId}-${i + 1}`)?.focus();
    }
    if (next.every((d) => d !== "")) onComplete(next.join(""));
  };

  return (
    <div>
      <div className="flex justify-center gap-2" role="group" aria-label="One-time code">
        {values.map((v, i) => (
          <input
            key={i}
            id={`${baseId}-${i}`}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={v}
            aria-label={`Digit ${i + 1}`}
            aria-invalid={!!error}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !values[i] && i > 0) document.getElementById(`${baseId}-${i - 1}`)?.focus();
            }}
            className={cn(
              "tnum size-12 rounded-input border-2 text-center text-xl font-extrabold text-navy-900 focus:border-brand-500 focus:outline-none",
              error ? "border-danger-600" : "border-steel-200",
            )}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-center text-xs font-semibold text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
}