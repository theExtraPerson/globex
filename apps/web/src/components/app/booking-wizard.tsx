"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft, ArrowRight, Camera, CheckCircle2, CreditCard, FileText, Home, Mail,
  Package, PartyPopper, Plus, Printer, RefreshCw, ShieldCheck, Trash2, Truck, Warehouse,
} from "lucide-react";
import { useGlobex, useMounted } from "@/lib/hooks";
import { store } from "@/lib/store";
import {
  PartySchema, QuoteRequestSchema, priceQuote, RATE_CARD, countryFlag, countryName,
  type Quote, type QuoteRequestInput, type Party, type PackageItem, type Shipment,
  type ShipmentDocument, type PaymentMethod, type Fulfilment, type Address,
} from "@/lib/contracts";
import { uid, formatDateEAT } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { TextField, Textarea, Select, CountrySelect, Checkbox } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";
import { Panel, KeyValueList, SummaryPanel, ReferenceBadge } from "@/design-system/panel";
import { Stepper, type StepDef } from "@/design-system/stepper";
import { PriceBreakdown, CurrencyAmount, FxNote } from "@/design-system/price";
import { FileUploader } from "@/design-system/uploader";
import { PaymentMethodSelector, PaymentProcessor } from "@/design-system/payment";
import { TaskHeader } from "@/components/shell/page-hero";
import { useDemoMode } from "@/components/shell/demo-banner";
import { QUOTE_HANDOFF_KEY } from "@/components/marketing/calculator";

const STEPS: StepDef[] = [
  { id: "quote", label: "Quote" },
  { id: "parties", label: "Parties" },
  { id: "packages", label: "Packages" },
  { id: "documents", label: "Documents" },
  { id: "review", label: "Review" },
  { id: "pay", label: "Pay" },
  { id: "done", label: "Confirmed" },
];

const PartiesSchema = z.object({
  sender: PartySchema,
  receiver: PartySchema,
  fulfilment: z.enum(["WAREHOUSE_COLLECTION", "HOME_DELIVERY"]),
});
type PartiesValues = z.infer<typeof PartiesSchema>;

interface PackageRow {
  id: string;
  description: string;
  weightKg: string;
  lengthCm: string;
  widthCm: string;
  heightCm: string;
  declaredUsd: string;
}
const newRow = (): PackageRow => ({ id: uid(), description: "", weightKg: "", lengthCm: "", widthCm: "", heightCm: "", declaredUsd: "" });

const RowSchema = z.object({
  description: z.string().min(3, "Describe the contents"),
  weightKg: z.coerce.number().positive("Weight must be greater than 0"),
  declaredUsd: z.coerce.number().min(0, "Enter the value in USD (0 if unknown)"),
});

const emptyParty = (countryCode: string, phone: string): Party => ({
  name: "", phone, email: "", addressLine: "", city: "", countryCode,
});

function Confetti() {
  const reduce = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.6 + Math.random() * 1.2,
        rotate: Math.random() * 360,
        color: ["#FF6B01", "#033B6C", "#386EA9", "#16A34A", "#F59E0B"][i % 5],
      })),
    [],
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0 block size-2.5 rounded-[2px]"
          style={{ left: `${p.x}%`, backgroundColor: p.color }}
          initial={{ y: -24, opacity: 1, rotate: 0 }}
          animate={{ y: 340, opacity: 0, rotate: p.rotate }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

export function BookingWizard() {
  const state = useGlobex();
  const mounted = useMounted();
  const demoMode = useDemoMode();
  const reduce = useReducedMotion();
  const user = state.user;

  const [step, setStep] = useState(0);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteDeclaredCents, setQuoteDeclaredCents] = useState(0);
  const [declaredUsd, setDeclaredUsd] = useState("");
  const [rows, setRows] = useState<PackageRow[]>([newRow()]);
  const [rowErrors, setRowErrors] = useState<Record<string, Record<string, string>>>({});
  const [cargoDescription, setCargoDescription] = useState("");
  const [cargoError, setCargoError] = useState<string | null>(null);
  const [prohibited, setProhibited] = useState(false);
  const [prohibitedError, setProhibitedError] = useState(false);
  const [docs, setDocs] = useState<ShipmentDocument[]>([]);
  const [terms, setTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("CARD");
  const [booking, setBooking] = useState<Shipment | null>(null);
  const [resumeDraft, setResumeDraft] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const keyRef = useRef(uid());
  const submittingRef = useRef(false);
  const bootRef = useRef(false);

  const quoteForm = useForm<QuoteRequestInput>({
    resolver: zodResolver(QuoteRequestSchema),
    defaultValues: { mode: "AIR", cargoType: "GENERAL", originCountry: "US", destinationCountry: "UG", weightKg: 5, packageCount: 1, insurance: true },
  });
  const partiesForm = useForm<PartiesValues>({
    resolver: zodResolver(PartiesSchema),
    defaultValues: {
      sender: emptyParty("US", "+1"),
      receiver: { ...emptyParty("UG", "+256"), city: "Kampala" },
      fulfilment: "WAREHOUSE_COLLECTION",
    },
  });

  const fulfilment = partiesForm.watch("fulfilment");
  const insurance = quoteForm.watch("insurance");
  const mode = quoteForm.watch("mode");
  const deliveryFee = fulfilment === "HOME_DELIVERY" ? RATE_CARD.deliveryFeeUsdCents : 0;
  const grandTotal = (quote?.totalUsdCents ?? 0) + deliveryFee;
  const expired = quote ? now > new Date(quote.validUntil).getTime() : false;
  const packageDeclaredCents = rows.reduce((s, r) => s + Math.round((parseFloat(r.declaredUsd) || 0) * 100), 0);

  /* Tick for quote expiry */
  useEffect(() => {
    if (!quote) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [quote]);

  /* Boot: quote hand-off from the public calculator + draft detection */
  useEffect(() => {
    if (!mounted || bootRef.current) return;
    bootRef.current = true;
    try {
      const raw = window.sessionStorage.getItem(QUOTE_HANDOFF_KEY);
      if (raw) {
        const { quote: q, declaredUsd: d } = JSON.parse(raw) as { quote: Quote; declaredUsd: string };
        if (q?.id && q.totalUsdCents > 0) {
          setQuote(q);
          setQuoteDeclaredCents(Math.round((parseFloat(d) || 0) * 100));
          setDeclaredUsd(d ?? "");
          quoteForm.reset({
            mode: q.mode, cargoType: q.cargoType, originCountry: q.originCountry,
            destinationCountry: q.destinationCountry, weightKg: q.weightKg,
            packageCount: 1, insurance: q.insurance,
          });
          toast.success("Quote carried over from the calculator", { description: `Locked at ${q.totalUsdCents / 100} USD for 48 hours.` });
        }
      }
    } catch { /* malformed hand-off — start fresh */ }
    if (store.getSnapshot().bookingDraft) setResumeDraft(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  /* Draft auto-save on meaningful changes (never after confirmation) */
  useEffect(() => {
    if (!mounted || booking || step === 0 || step >= 6) return;
    const v = partiesForm.getValues();
    store.saveBookingDraft(keyRef.current, {
      quote, quoteDeclaredCents, declaredUsd, rows, cargoDescription, docs, terms, method,
      sender: v.sender, receiver: v.receiver, fulfilment: v.fulfilment,
      quoteInputs: quoteForm.getValues(),
    }, step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, quote, rows, docs, cargoDescription, terms, method, mounted, booking]);

  const resume = () => {
    const draft = store.getSnapshot().bookingDraft;
    if (!draft) return;
    const v = draft.values as Record<string, unknown>;
    try {
      if (v.quote) setQuote(v.quote as Quote);
      if (typeof v.quoteDeclaredCents === "number") setQuoteDeclaredCents(v.quoteDeclaredCents);
      if (typeof v.declaredUsd === "string") setDeclaredUsd(v.declaredUsd);
      if (Array.isArray(v.rows) && v.rows.length) setRows(v.rows as PackageRow[]);
      if (typeof v.cargoDescription === "string") setCargoDescription(v.cargoDescription);
      if (Array.isArray(v.docs)) setDocs(v.docs as ShipmentDocument[]);
      if (typeof v.terms === "boolean") setTerms(v.terms);
      if (v.method) setMethod(v.method as PaymentMethod);
      if (v.sender && v.receiver) {
        partiesForm.reset({ sender: v.sender as Party, receiver: v.receiver as Party, fulfilment: (v.fulfilment as Fulfilment) ?? "WAREHOUSE_COLLECTION" });
      }
      if (v.quoteInputs) quoteForm.reset(v.quoteInputs as QuoteRequestInput);
      keyRef.current = draft.key;
      setStep(Math.min(draft.step, 5));
      toast.success("Draft restored", { description: `Saved ${formatDateEAT(draft.savedAt)} — you are back on step ${Math.min(draft.step, 5) + 1}.` });
    } catch {
      toast.error("Could not restore the draft — starting fresh.");
    }
    setResumeDraft(false);
  };

  const discardDraft = () => {
    store.clearBookingDraft();
    setResumeDraft(false);
  };

  const fillFromAddress = (target: "sender" | "receiver", a: Address) => {
    partiesForm.setValue(`${target}.name`, a.recipient, { shouldValidate: true });
    partiesForm.setValue(`${target}.phone`, a.phone, { shouldValidate: true });
    partiesForm.setValue(`${target}.addressLine`, a.line, { shouldValidate: true });
    partiesForm.setValue(`${target}.city`, a.city, { shouldValidate: true });
    partiesForm.setValue(`${target}.countryCode`, a.countryCode, { shouldValidate: true });
    toast.success(`${a.label} address filled into ${target}`);
  };

  const requote = (declaredCents: number) => {
    const priced = priceQuote(quoteForm.getValues(), declaredCents);
    setQuote({ ...priced, id: uid(), createdAt: new Date().toISOString() });
    setQuoteDeclaredCents(declaredCents);
    setNow(Date.now());
    toast.success("Quote refreshed at current rates");
  };

  const validatePackages = (): boolean => {
    const errors: Record<string, Record<string, string>> = {};
    rows.forEach((r) => {
      const parsed = RowSchema.safeParse(r);
      const fieldErrors: Record<string, string> = {};
      if (!parsed.success) {
        parsed.error.issues.forEach((i) => { fieldErrors[String(i.path[0])] = i.message; });
      }
      (["lengthCm", "widthCm", "heightCm"] as const).forEach((dim) => {
        const raw = r[dim].trim();
        if (raw && (!/^\d+(\.\d+)?$/.test(raw) || parseFloat(raw) <= 0)) fieldErrors[dim] = "Enter a positive number";
      });
      if (Object.keys(fieldErrors).length) errors[r.id] = fieldErrors;
    });
    setRowErrors(errors);
    const cargoOk = cargoDescription.trim().length >= 3;
    setCargoError(cargoOk ? null : "Give a short summary of the shipment contents");
    setProhibitedError(!prohibited);
    return Object.keys(errors).length === 0 && cargoOk && prohibited;
  };

  const goNext = async () => {
    if (step === 0) {
      if (!quote) return;
      if (expired) { toast.error("This quote has expired — refresh it to continue."); return; }
    }
    if (step === 1) {
      const ok = await partiesForm.trigger();
      if (!ok) { toast.error("Check the highlighted fields before continuing."); return; }
    }
    if (step === 2 && !validatePackages()) {
      toast.error("Check the package details before continuing.");
      return;
    }
    if (step === 4) {
      if (expired) { toast.error("The quote expired — refresh it on the Review step."); return; }
      if (!terms) { setTermsError(true); toast.error("Accept the terms to continue."); return; }
    }
    setStep((s) => Math.min(s + 1, 6));
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const finalize = (payNow: boolean) => {
    if (!quote || submittingRef.current) return;
    submittingRef.current = true;
    const v = partiesForm.getValues();
    const packages: PackageItem[] = rows.map((r) => ({
      id: r.id,
      description: r.description.trim(),
      weightKg: parseFloat(r.weightKg) || 0,
      lengthCm: r.lengthCm ? parseFloat(r.lengthCm) : undefined,
      widthCm: r.widthCm ? parseFloat(r.widthCm) : undefined,
      heightCm: r.heightCm ? parseFloat(r.heightCm) : undefined,
      declaredValueUsdCents: Math.round((parseFloat(r.declaredUsd) || 0) * 100),
    }));
    const shipment = store.createBooking({
      quote, sender: v.sender, receiver: v.receiver, fulfilment: v.fulfilment,
      packages, cargoDescription: cargoDescription.trim(), documents: docs,
      payNow, method: payNow ? method : undefined, idempotencyKey: keyRef.current,
    });
    submittingRef.current = false;
    if (!shipment) {
      toast.error("Bookings are temporarily unavailable — please try again shortly.");
      return;
    }
    window.sessionStorage.removeItem(QUOTE_HANDOFF_KEY);
    setBooking(shipment);
    setStep(6);
    window.scrollTo({ top: 0 });
    toast.success(`Booking confirmed — ${shipment.trackingNumber}`);
  };

  const quoteLines = quote
    ? [...quote.lines, ...(deliveryFee ? [{ label: "Home delivery (Kampala)", usdCents: deliveryFee }] : [])]
    : [];

  /* ---------------- render ---------------- */

  const summary = (
    <SummaryPanel title="Booking summary" icon={<Package className="size-4" aria-hidden />}>
      {quote ? (
        <div className="space-y-3">
          <KeyValueList
            rows={[
              { label: "Route", value: `${countryFlag(quote.originCountry)} ${quote.originCountry} → ${countryFlag(quote.destinationCountry)} ${quote.destinationCountry}` },
              { label: "Mode", value: quote.mode === "AIR" ? "Air freight · ~7 days" : "Sea freight · ~35 days" },
              { label: "Chargeable weight", value: `${quote.chargeableWeightKg} kg` },
              { label: "Insurance", value: quote.insurance ? "Included" : "Not included" },
              { label: "Handover", value: fulfilment === "HOME_DELIVERY" ? "Home delivery" : "Warehouse collection" },
            ]}
          />
          <div className="border-t border-steel-100 pt-3">
            <PriceBreakdown lines={quoteLines} totalUsdCents={grandTotal} totalLabel="Total due" />
          </div>
          <p className={`text-xs font-bold ${expired ? "text-danger-600" : "text-steel-500"}`}>
            {expired ? "Quote expired — refresh before paying." : `Quote locked until ${formatDateEAT(quote.validUntil)}`}
          </p>
          <FxNote />
        </div>
      ) : (
        <p className="text-sm text-steel-500">Get a quote in step 1 and your price breakdown will appear here — locked for 48 hours.</p>
      )}
    </SummaryPanel>
  );

  return (
    <>
      <TaskHeader
        title="Book a"
        highlight="Shipment"
        subtitle="Seven guided steps — quote, parties, packages, documents, review, pay, done."
        icon={<Truck />}
      />

      <div className="space-y-5 px-4 py-6 sm:px-6">
        {resumeDraft && (
          <Alert tone="info" title="You have a saved booking draft">
            <p>Pick up where you left off, or start a new booking.</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={resume}>Resume draft</Button>
              <Button size="sm" variant="outline" onClick={discardDraft}>Start fresh</Button>
            </div>
          </Alert>
        )}

        <div className="rounded-card bg-white p-4 shadow-1 sm:p-5">
          <Stepper steps={STEPS} current={step} />
        </div>

        {/* Mobile compact total strip */}
        {quote && step < 6 && (
          <div className="flex items-center justify-between rounded-card bg-navy-900 px-4 py-3 text-white lg:hidden">
            <span className="text-xs font-bold text-white/80">{expired ? "Quote expired" : "Locked total"}</span>
            <CurrencyAmount usdCents={grandTotal} size="md" showEquivalent={false} />
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="space-y-5"
              >
                {/* STEP 1 — QUOTE */}
                {step === 0 && (
                  <Panel title="Step 1 · Your quote" icon={<CreditCard className="size-4" aria-hidden />}>
                    {quote ? (
                      <div className="space-y-4">
                        {expired && (
                          <Alert tone="warning" title="This quote has expired">
                            <p>Rates are locked for 48 hours. Refresh to get the current price — one tap.</p>
                            <Button size="sm" className="mt-3" onClick={() => requote(packageDeclaredCents || quoteDeclaredCents)} icon={<RefreshCw className="size-4" aria-hidden />}>
                              Refresh quote
                            </Button>
                          </Alert>
                        )}
                        <PriceBreakdown lines={quote.lines} totalUsdCents={quote.totalUsdCents} totalLabel="Quote total" />
                        <p className="text-xs text-steel-500">
                          {quote.mode === "AIR" ? "Air freight" : "Sea freight"} · {countryName(quote.originCountry)} → {countryName(quote.destinationCountry)} · {quote.chargeableWeightKg} kg chargeable · valid until {formatDateEAT(quote.validUntil)}.
                        </p>
                        <Button variant="outline" size="sm" onClick={() => { setQuote(null); window.sessionStorage.removeItem(QUOTE_HANDOFF_KEY); }} icon={<RefreshCw className="size-4" aria-hidden />}>
                          Change shipment details
                        </Button>
                      </div>
                    ) : (
                      <form
                        className="space-y-4"
                        onSubmit={quoteForm.handleSubmit((values) => {
                          const declared = Math.round((parseFloat(declaredUsd) || 0) * 100);
                          const priced = priceQuote(values, declared);
                          setQuote({ ...priced, id: uid(), createdAt: new Date().toISOString() });
                          setQuoteDeclaredCents(declared);
                          setNow(Date.now());
                        })}
                      >
                        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Freight mode">
                          {(["AIR", "SEA"] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              role="radio"
                              aria-checked={mode === m}
                              onClick={() => quoteForm.setValue("mode", m)}
                              className={`rounded-card border-2 p-4 text-left transition-all ${mode === m ? "border-brand-500 bg-brand-50" : "border-steel-200 bg-white hover:border-sea-500"}`}
                            >
                              <span className="block text-sm font-extrabold text-navy-900">{m === "AIR" ? "✈️ Air freight" : "🚢 Sea freight"}</span>
                              <span className="block text-xs text-steel-500">{m === "AIR" ? "~7 days · $11.50/kg" : "~35 days · $3.20/kg"}</span>
                            </button>
                          ))}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <CountrySelect label="From" value={quoteForm.watch("originCountry")} onChange={(c) => quoteForm.setValue("originCountry", c)} error={quoteForm.formState.errors.originCountry?.message} required />
                          <CountrySelect label="To" value={quoteForm.watch("destinationCountry")} onChange={(c) => quoteForm.setValue("destinationCountry", c)} error={quoteForm.formState.errors.destinationCountry?.message} required />
                          <TextField label="Total weight" type="number" step="0.1" min="0.1" unit="kg" error={quoteForm.formState.errors.weightKg?.message} {...quoteForm.register("weightKg")} required />
                          <TextField label="Number of packages" type="number" min="1" max="100" error={quoteForm.formState.errors.packageCount?.message} {...quoteForm.register("packageCount")} required />
                          <Select label="Cargo type" {...quoteForm.register("cargoType")}>
                            <option value="GENERAL">General goods</option>
                            <option value="FRAGILE">Fragile</option>
                            <option value="ELECTRONICS">Electronics</option>
                            <option value="PERISHABLE">Perishable</option>
                          </Select>
                          <div className="flex items-end pb-1">
                            <Checkbox label="Insure this shipment (3% of declared value)" checked={insurance} onChange={(v) => quoteForm.setValue("insurance", v)} />
                          </div>
                        </div>
                        {insurance && (
                          <TextField label="Declared value" type="number" step="0.01" min="0" unit="USD" hint="Sets your insurance cover and the customs estimate." value={declaredUsd} onChange={(e) => setDeclaredUsd(e.target.value)} />
                        )}
                        <Button type="submit" size="lg" className="w-full sm:w-auto">Get Instant Quote <ArrowRight className="size-4" aria-hidden /></Button>
                      </form>
                    )}
                  </Panel>
                )}

                {/* STEP 2 — PARTIES */}
                {step === 1 && (
                  <div className="space-y-5">
                    {(["sender", "receiver"] as const).map((target) => (
                      <Panel key={target} title={target === "sender" ? "Step 2 · Sender (origin)" : "Receiver (Uganda)"} icon={<ShieldCheck className="size-4" aria-hidden />}>
                        {state.addresses.length > 0 && (
                          <div className="mb-4 flex flex-wrap gap-2">
                            <span className="text-xs font-bold text-steel-500">Saved addresses:</span>
                            {state.addresses.map((a) => (
                              <button key={a.id} type="button" onClick={() => fillFromAddress(target, a)} className="rounded-full border border-sea-500/40 bg-sea-100/50 px-3 py-1 text-xs font-bold text-sea-500 hover:bg-sea-100">
                                {a.label} · {a.recipient}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="grid gap-4 sm:grid-cols-2">
                          <TextField label="Full name" error={partiesForm.formState.errors[target]?.name?.message} {...partiesForm.register(`${target}.name`)} required />
                          <TextField label="Phone" type="tel" hint="Include the country code" error={partiesForm.formState.errors[target]?.phone?.message} {...partiesForm.register(`${target}.phone`)} required />
                          <TextField label="Email (optional)" type="email" error={partiesForm.formState.errors[target]?.email?.message} {...partiesForm.register(`${target}.email`)} />
                          <CountrySelect label="Country" value={partiesForm.watch(`${target}.countryCode`)} onChange={(c) => partiesForm.setValue(`${target}.countryCode`, c)} required />
                          <TextField label="Street address" className="sm:col-span-2" error={partiesForm.formState.errors[target]?.addressLine?.message} {...partiesForm.register(`${target}.addressLine`)} required />
                          <TextField label="City" error={partiesForm.formState.errors[target]?.city?.message} {...partiesForm.register(`${target}.city`)} required />
                        </div>
                      </Panel>
                    ))}
                    <Panel title="Handover in Uganda" icon={<Home className="size-4" aria-hidden />}>
                      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Handover method">
                        {([
                          { id: "WAREHOUSE_COLLECTION", icon: Warehouse, label: "Warehouse collection", sub: "Free · Kampala warehouse, Mon–Sat" },
                          { id: "HOME_DELIVERY", icon: Home, label: "Home delivery", sub: `+$${RATE_CARD.deliveryFeeUsdCents / 100} · Kampala metro, 1–2 days after clearance` },
                        ] as const).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            role="radio"
                            aria-checked={fulfilment === f.id}
                            onClick={() => partiesForm.setValue("fulfilment", f.id)}
                            className={`flex items-start gap-3 rounded-card border-2 p-4 text-left transition-all ${fulfilment === f.id ? "border-brand-500 bg-brand-50" : "border-steel-200 bg-white hover:border-sea-500"}`}
                          >
                            <f.icon className={`mt-0.5 size-5 shrink-0 ${fulfilment === f.id ? "text-brand-600" : "text-sea-500"}`} aria-hidden />
                            <span>
                              <span className="block text-sm font-extrabold text-navy-900">{f.label}</span>
                              <span className="block text-xs text-steel-500">{f.sub}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </Panel>
                  </div>
                )}

                {/* STEP 3 — PACKAGES & DECLARATION */}
                {step === 2 && (
                  <div className="space-y-5">
                    <Panel title="Step 3 · Packages & declaration" icon={<Package className="size-4" aria-hidden />}>
                      <div className="space-y-4">
                        {rows.map((r, i) => (
                          <fieldset key={r.id} className="rounded-input border border-steel-200 p-4">
                            <legend className="px-1 text-xs font-extrabold tracking-wide text-navy-900 uppercase">Package {i + 1}</legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <TextField label="Contents" className="sm:col-span-2" placeholder="e.g. 2 laptops and accessories" error={rowErrors[r.id]?.description} value={r.description} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, description: e.target.value } : x)))} required />
                              <TextField label="Weight" type="number" step="0.1" min="0.1" unit="kg" error={rowErrors[r.id]?.weightKg} value={r.weightKg} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, weightKg: e.target.value } : x)))} required />
                              <TextField label="Declared value" type="number" step="0.01" min="0" unit="USD" hint="True purchase value" error={rowErrors[r.id]?.declaredUsd} value={r.declaredUsd} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, declaredUsd: e.target.value } : x)))} required />
                              <TextField label="Length (optional)" type="number" min="1" unit="cm" error={rowErrors[r.id]?.lengthCm} value={r.lengthCm} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, lengthCm: e.target.value } : x)))} />
                              <TextField label="Width (optional)" type="number" min="1" unit="cm" error={rowErrors[r.id]?.widthCm} value={r.widthCm} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, widthCm: e.target.value } : x)))} />
                              <TextField label="Height (optional)" type="number" min="1" unit="cm" error={rowErrors[r.id]?.heightCm} value={r.heightCm} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, heightCm: e.target.value } : x)))} />
                            </div>
                            {rows.length > 1 && (
                              <Button variant="ghost" size="sm" className="mt-2 text-danger-600" onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))} icon={<Trash2 className="size-4" aria-hidden />}>
                                Remove package
                              </Button>
                            )}
                          </fieldset>
                        ))}
                        <Button variant="outline" size="sm" onClick={() => setRows((prev) => [...prev, newRow()])} icon={<Plus className="size-4" aria-hidden />}>
                          Add another package
                        </Button>
                        <Textarea label="Shipment summary" placeholder="Short description used on the waybill, e.g. Electronics — laptops and phone accessories" error={cargoError ?? undefined} value={cargoDescription} onChange={(e) => setCargoDescription(e.target.value)} required />
                        <div>
                          <Checkbox
                            label={<>I confirm these goods are <Link href="/prohibited-items" target="_blank" className="font-bold text-sea-500 underline">not prohibited</Link> and the declared values are accurate.</>}
                            checked={prohibited}
                            onChange={(v) => { setProhibited(v); if (v) setProhibitedError(false); }}
                          />
                          {prohibitedError && <p className="mt-1 text-xs font-bold text-danger-600">You must confirm the declaration to continue.</p>}
                        </div>
                      </div>
                    </Panel>
                  </div>
                )}

                {/* STEP 4 — DOCUMENTS & PHOTOS */}
                {step === 3 && (
                  <Panel title="Step 4 · Documents & photos" icon={<Camera className="size-4" aria-hidden />}>
                    <p className="mb-4 text-sm text-steel-500">
                      Optional but recommended: package photos speed up receiving, and the purchase invoice is required for customs clearance. You can also add these later from the shipment page.
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FileUploader kind="photo" label="Package photos" hint="Camera or gallery · compressed automatically · max 5 MB each" accept="image/*" capture onUploaded={(d) => setDocs((prev) => [...prev, d])} />
                      <FileUploader kind="invoice" label="Purchase invoice" hint="Photo or PDF of the store invoice · max 5 MB" accept="image/*,application/pdf" onUploaded={(d) => setDocs((prev) => [...prev, d])} />
                    </div>
                    {docs.length > 0 && (
                      <ul className="mt-4 divide-y divide-steel-100">
                        {docs.map((d) => (
                          <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                            <span className="flex min-w-0 items-center gap-2">
                              <FileText className="size-4 shrink-0 text-sea-500" aria-hidden />
                              <span className="truncate text-sm font-bold text-navy-900">{d.name}</span>
                              <span className="shrink-0 rounded-full bg-sea-100 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-sea-500 uppercase">{d.kind}</span>
                            </span>
                            <button type="button" aria-label={`Remove ${d.name}`} onClick={() => setDocs((prev) => prev.filter((x) => x.id !== d.id))} className="text-steel-400 hover:text-danger-600">
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Panel>
                )}

                {/* STEP 5 — REVIEW */}
                {step === 4 && quote && (
                  <div className="space-y-5">
                    {expired && (
                      <Alert tone="danger" title="Quote expired">
                        <p>Your 48-hour price lock ran out. Refresh at current rates before paying.</p>
                        <Button size="sm" className="mt-3" onClick={() => requote(packageDeclaredCents || quoteDeclaredCents)} icon={<RefreshCw className="size-4" aria-hidden />}>Refresh quote</Button>
                      </Alert>
                    )}
                    {quote.insurance && !expired && packageDeclaredCents !== quoteDeclaredCents && (
                      <Alert tone="info" title="Declared value changed">
                        <p>Your packages now declare ${(packageDeclaredCents / 100).toFixed(2)} but the quote insured ${(quoteDeclaredCents / 100).toFixed(2)}. Update the quote so your cover matches.</p>
                        <Button size="sm" variant="outline" className="mt-3" onClick={() => requote(packageDeclaredCents)}>Update quote</Button>
                      </Alert>
                    )}
                    <Panel title="Step 5 · Review your booking" icon={<CheckCircle2 className="size-4" aria-hidden />}>
                      <KeyValueList
                        rows={[
                          { label: "Route", value: `${countryName(quote.originCountry)} → ${countryName(quote.destinationCountry)} · ${quote.mode}` },
                          { label: "Sender", value: `${partiesForm.getValues("sender").name} · ${partiesForm.getValues("sender").city}` },
                          { label: "Receiver", value: `${partiesForm.getValues("receiver").name} · ${partiesForm.getValues("receiver").city}` },
                          { label: "Handover", value: fulfilment === "HOME_DELIVERY" ? "Home delivery (Kampala)" : "Warehouse collection (Kampala)" },
                          { label: "Packages", value: `${rows.length} · ${rows.reduce((s, r) => s + (parseFloat(r.weightKg) || 0), 0).toFixed(1)} kg total` },
                          { label: "Contents", value: cargoDescription },
                          { label: "Documents", value: docs.length ? `${docs.length} attached` : "None yet" },
                          { label: "ETA", value: quote.mode === "AIR" ? "~7 days after warehouse receipt" : "~35 days after sailing" },
                        ]}
                      />
                      <div className="mt-4 border-t border-steel-100 pt-4">
                        <PriceBreakdown lines={quoteLines} totalUsdCents={grandTotal} totalLabel="Total due" />
                      </div>
                      <div className="mt-4">
                        <Checkbox
                          label={<>I accept the <Link href="/terms" target="_blank" className="font-bold text-sea-500 underline">terms of service</Link> and <Link href="/refunds" target="_blank" className="font-bold text-sea-500 underline">refund policy</Link>, and confirm the declaration is accurate.</>}
                          checked={terms}
                          onChange={(v) => { setTerms(v); if (v) setTermsError(false); }}
                        />
                        {termsError && <p className="mt-1 text-xs font-bold text-danger-600">Accept the terms to continue to payment.</p>}
                      </div>
                    </Panel>
                  </div>
                )}

                {/* STEP 6 — PAY */}
                {step === 5 && quote && (
                  <Panel title="Step 6 · Payment" icon={<CreditCard className="size-4" aria-hidden />}>
                    {expired ? (
                      <Alert tone="danger" title="Quote expired before payment">
                        <p>No money was moved. Go back to Review and refresh the quote.</p>
                        <Button size="sm" className="mt-3" variant="outline" onClick={goBack} icon={<ArrowLeft className="size-4" aria-hidden />}>Back to Review</Button>
                      </Alert>
                    ) : (
                      <div className="space-y-5">
                        <div className="flex items-center justify-between rounded-input bg-brand-50 px-4 py-3">
                          <span className="text-sm font-bold text-navy-900">Amount due now</span>
                          <CurrencyAmount usdCents={grandTotal} size="lg" showEquivalent={false} />
                        </div>
                        <PaymentMethodSelector value={method} onChange={setMethod} allowLater={Boolean(user?.verified)} />
                        {method === "INVOICE_LATER" ? (
                          <div className="space-y-3">
                            <Alert tone="info" title="Pay within 3 days">
                              <p>We will issue an invoice and hold dispatch until it is paid. Your cargo is received and registered in the meantime.</p>
                            </Alert>
                            <Button size="lg" className="w-full sm:w-auto" onClick={() => finalize(false)}>
                              Confirm booking — invoice later <ArrowRight className="size-4" aria-hidden />
                            </Button>
                          </div>
                        ) : (
                          <PaymentProcessor
                            method={method}
                            amountUsdCents={grandTotal}
                            reference={quote.id}
                            demoMode={demoMode}
                            onSuccess={() => finalize(true)}
                          />
                        )}
                        <p className="text-xs text-steel-500">
                          Duplicate submissions are protected — retrying a failed payment never creates a second booking.
                        </p>
                      </div>
                    )}
                  </Panel>
                )}

                {/* STEP 7 — CONFIRMATION */}
                {step === 6 && booking && (
                  <div className="relative overflow-hidden rounded-card bg-white p-6 text-center shadow-2 sm:p-10">
                    <Confetti />
                    <motion.span
                      initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-100 text-success-600"
                    >
                      <PartyPopper className="size-8" aria-hidden />
                    </motion.span>
                    <h2 className="mt-4 text-2xl font-extrabold text-navy-900">Booking confirmed!</h2>
                    <p className="mt-1 text-sm text-steel-500">
                      {booking.paid ? "Payment received — your shipment is on its way." : "Invoice issued — pay within 3 days to keep dispatch on schedule."}
                    </p>
                    <div className="mt-5 flex justify-center">
                      <ReferenceBadge value={booking.trackingNumber} />
                    </div>
                    <div className="mx-auto mt-6 max-w-md space-y-3 text-left">
                      {[
                        { t: "Drop off or hand over your cargo", b: `Bring it to the ${countryName(booking.originCountry)} warehouse with your reference, or hand it to our agent.` },
                        { t: "We weigh, register and dispatch", b: "You will get a notification at every stage — 10 in total, from receipt to handover." },
                        { t: booking.fulfilment === "HOME_DELIVERY" ? "Delivered to your door" : "Collect in Kampala", b: booking.fulfilment === "HOME_DELIVERY" ? "Home delivery 1–2 days after customs clearance." : "We will notify you when it is ready at the Kampala warehouse." },
                      ].map((s, i) => (
                        <div key={s.t} className="flex gap-3 rounded-input bg-mist/60 p-3">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-extrabold text-white">{i + 1}</span>
                          <span>
                            <span className="block text-sm font-extrabold text-navy-900">{s.t}</span>
                            <span className="block text-xs text-steel-500">{s.b}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      <ButtonLink href={`/app/shipments/${booking.id}`} size="lg">Track this shipment <ArrowRight className="size-4" aria-hidden /></ButtonLink>
                      {!booking.paid && booking.invoiceId && (
                        <ButtonLink href={`/app/pay/${booking.invoiceId}`} variant="outline" size="lg">Pay invoice now</ButtonLink>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs font-bold">
                      <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 text-sea-500 hover:underline">
                        <Printer className="size-3.5" aria-hidden /> Print confirmation
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (demoMode) toast.info("Demo mode — email delivery is simulated.", { description: `In production the confirmation goes to ${user?.email}.` });
                          else toast.success(`Confirmation emailed to ${user?.email}`);
                        }}
                        className="inline-flex items-center gap-1 text-sea-500 hover:underline"
                      >
                        <Mail className="size-3.5" aria-hidden /> Email me a copy
                      </button>
                      <Link href="/app" className="text-sea-500 hover:underline">Back to dashboard</Link>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Step navigation */}
            {step < 5 && (
              <div className="mt-5 flex items-center justify-between gap-3">
                <Button variant="ghost" onClick={goBack} disabled={step === 0} icon={<ArrowLeft className="size-4" aria-hidden />}>
                  Back
                </Button>
                <Button size="lg" onClick={goNext} disabled={step === 0 && !quote}>
                  {step === 4 ? "Continue to payment" : "Continue"} <ArrowRight className="size-4" aria-hidden />
                </Button>
              </div>
            )}
            {step === 5 && !expired && (
              <div className="mt-5">
                <Button variant="ghost" onClick={goBack} icon={<ArrowLeft className="size-4" aria-hidden />}>Back to Review</Button>
              </div>
            )}
          </div>

          {/* Sticky summary (desktop) */}
          {step < 6 && <div className="hidden lg:sticky lg:top-24 lg:block">{summary}</div>}
        </div>
      </div>
    </>
  );
}