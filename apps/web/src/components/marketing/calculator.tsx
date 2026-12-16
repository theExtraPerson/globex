"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowRight, Calculator as CalcIcon, Clock, Plane, RefreshCw, Ship } from "lucide-react";
import { cn, uid } from "@/lib/utils";
import { priceQuote, QuoteRequestSchema, type Quote, type QuoteRequestInput } from "@/lib/contracts";
import { Button } from "@/design-system/button";
import { Checkbox, CountrySelect, Select, TextField } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { PriceBreakdown } from "@/design-system/price";
import { CurrencySwitch } from "@/components/shell/app-shell";

export const QUOTE_HANDOFF_KEY = "globex-quote-handoff";

function ValidityCountdown({ validUntil, onExpired }: { validUntil: string; onExpired: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const remaining = new Date(validUntil).getTime() - now;
  useEffect(() => {
    if (remaining <= 0) onExpired();
  }, [remaining, onExpired]);
  if (remaining <= 0) return null;
  const h = Math.floor(remaining / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const s = Math.floor((remaining % 60000) / 1000);
  return (
    <p className="tnum flex items-center gap-1.5 text-xs font-bold text-steel-500" aria-live="off">
      <Clock className="size-3.5 text-brand-600" aria-hidden />
      Quote locked for {h}h {String(m).padStart(2, "0")}m {String(s).padStart(2, "0")}s
    </p>
  );
}

export function QuoteCalculator() {
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [expired, setExpired] = useState(false);
  const [declaredUsd, setDeclaredUsd] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuoteRequestInput>({
    resolver: zodResolver(QuoteRequestSchema),
    defaultValues: {
      mode: "AIR",
      cargoType: "GENERAL",
      originCountry: "US",
      destinationCountry: "UG",
      weightKg: 5,
      packageCount: 1,
      insurance: true,
    },
  });

  const mode = watch("mode");
  const insurance = watch("insurance");
  const originCountry = watch("originCountry");

  const onSubmit = (values: QuoteRequestInput) => {
    const declared = Math.round((parseFloat(declaredUsd) || 0) * 100);
    const priced = priceQuote(values, declared);
    setExpired(false);
    setQuote({ ...priced, id: uid(), createdAt: new Date().toISOString() });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const continueToBook = () => {
    if (!quote) return;
    window.sessionStorage.setItem(QUOTE_HANDOFF_KEY, JSON.stringify({ quote, declaredUsd }));
    router.push("/app/shipments/new");
  };

  /* ---------- Result screen (guide fix #5) ---------- */
  if (quote) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Panel title="Your quote" icon={<CalcIcon className="size-4" aria-hidden />} action={<CurrencySwitch />}>
            {expired ? (
              <div className="space-y-4">
                <Alert tone="warning" title="This quote has expired">
                  Rates are locked for 48 hours. Recalculate to get the current price — it takes one tap.
                </Alert>
                <Button onClick={() => { setQuote(null); setExpired(false); }} icon={<RefreshCw className="size-4" aria-hidden />}>
                  Recalculate
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-steel-500">
                    {quote.mode === "AIR" ? "Air freight" : "Sea freight"} · {quote.weightKg} kg · {quote.chargeableWeightKg} kg chargeable
                  </p>
                  <ValidityCountdown validUntil={quote.validUntil} onExpired={() => setExpired(true)} />
                </div>
                <PriceBreakdown
                  lines={quote.lines}
                  totalUsdCents={quote.totalUsdCents}
                  totalLabel="Total to Globex"
                  footer={
                    <p className="mt-3 text-xs text-steel-500">
                      Customs duties are assessed by URA on arrival (planning estimate ≈ 18% of declared value) and invoiced at cost. Doorstep delivery, if chosen at booking, adds $15.00.
                    </p>
                  }
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="lg" onClick={continueToBook}>
                    Continue to Book <ArrowRight className="size-4" aria-hidden />
                  </Button>
                  <Button size="lg" variant="outline" onClick={() => setQuote(null)} icon={<RefreshCw className="size-4" aria-hidden />}>
                    Adjust Shipment
                  </Button>
                </div>
              </div>
            )}
          </Panel>
          <Alert tone="info" title="What happens next">
            Booking takes about 3 minutes: parties, packages, documents, review, then payment. Your quote carries over — no re-typing.
          </Alert>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card bg-white p-5 shadow-1">
            <h3 className="text-sm font-extrabold text-navy-900">Quote summary</h3>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                ["Reference", quote.id.slice(0, 8).toUpperCase()],
                ["Mode", quote.mode === "AIR" ? "Air · 5–9 days" : "Sea · 30–40 days"],
                ["Route", `${quote.originCountry} → ${quote.destinationCountry}`],
                ["Chargeable weight", `${quote.chargeableWeightKg} kg`],
                ["Insurance", quote.insurance ? "Included (3% of declared value)" : "Not included"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-steel-500">{k}</dt>
                  <dd className="text-right font-bold text-navy-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {!quote.insurance && (
            <Alert tone="warning" title="No insurance selected">
              Without insurance, liability for loss or damage is limited to the shipping fee. You can add it during booking.
            </Alert>
          )}
        </aside>
      </motion.div>
    );
  }

  /* ---------- Input form ---------- */
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <Panel title="Shipment details" icon={<CalcIcon className="size-4" aria-hidden />}>
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-navy-900">Freight mode <span className="text-brand-600" aria-hidden>*</span></legend>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Freight mode">
              {([
                { id: "AIR", label: "Air Freight", sub: "5–9 days · $11.50/kg", icon: Plane },
                { id: "SEA", label: "Sea Freight", sub: "30–40 days · $3.20/kg", icon: Ship },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mode === m.id}
                  onClick={() => setValue("mode", m.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-card border-2 px-4 py-4 transition-all",
                    mode === m.id ? "border-brand-500 bg-brand-50 shadow-1" : "border-steel-200 bg-white hover:border-sea-500",
                  )}
                >
                  <m.icon className={cn("size-6", mode === m.id ? "text-brand-600" : "text-sea-500")} aria-hidden />
                  <span className="text-sm font-extrabold text-navy-900">{m.label}</span>
                  <span className="text-[11px] font-semibold text-steel-500">{m.sub}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <CountrySelect
              label="Origin country"
              required
              value={originCountry}
              onChange={(code) => setValue("originCountry", code)}
              error={errors.originCountry?.message}
            />
            <CountrySelect label="Destination" value="UG" onChange={() => {}} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Total weight"
              required
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0.1"
              unit="kg"
              hint="Estimate is fine — we re-weigh at the warehouse and true up."
              error={errors.weightKg?.message}
              {...register("weightKg")}
            />
            <TextField
              label="Number of packages"
              required
              type="number"
              inputMode="numeric"
              min="1"
              error={errors.packageCount?.message}
              {...register("packageCount")}
            />
          </div>

          <Select label="Cargo type" required error={errors.cargoType?.message} {...register("cargoType")}>
            <option value="GENERAL">General goods</option>
            <option value="FRAGILE">Fragile</option>
            <option value="ELECTRONICS">Electronics</option>
            <option value="PERISHABLE">Perishable (approval required)</option>
          </Select>

          <div className="space-y-3 rounded-input bg-sea-100/60 p-4">
            <Checkbox
              label="Add insurance (3% of declared value, min $5)"
              hint="Covers loss or damage up to the declared value."
              checked={insurance}
              onChange={(v) => setValue("insurance", v)}
            />
            {insurance && (
              <TextField
                label="Declared value of goods"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                unit="USD"
                hint="The true purchase value — it sets both your insurance cover and the customs estimate."
                value={declaredUsd}
                onChange={(e) => setDeclaredUsd(e.target.value)}
              />
            )}
          </div>

          <Button type="submit" size="lg" className="w-full sm:w-auto">
            Calculate Price <ArrowRight className="size-4" aria-hidden />
          </Button>
        </div>
      </Panel>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-card bg-white p-5 shadow-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-navy-900">Display currency</h3>
            <CurrencySwitch />
          </div>
          <p className="mt-2 text-xs text-steel-500">Prices are quoted in USD and shown in your chosen currency at the disclosed rate.</p>
        </div>
        <Alert tone="info" title="No account needed">
          Pricing is free and instant. You only create an account when you are ready to book.
        </Alert>
        <div className="rounded-card bg-white p-5 text-sm shadow-1">
          <h3 className="font-extrabold text-navy-900">What's included</h3>
          <ul className="mt-2 space-y-1.5 text-steel-500">
            <li>· Warehouse receipt, weighing & photos</li>
            <li>· Live 10-stage tracking</li>
            <li>· Customs clearance handling</li>
            <li>· Free collection at our Kampala warehouse</li>
          </ul>
        </div>
      </aside>
    </form>
  );
}