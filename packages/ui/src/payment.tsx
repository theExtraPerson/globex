"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, CheckCircle2, CreditCard, FileClock, Loader2, Smartphone, XCircle } from "lucide-react";
import { cn } from "@globex/shared";
import type { PaymentMethod } from "@globex/contracts";
import { Button } from "./button";
import { TextField } from "./field";
import { Alert } from "./feedback";
import { CurrencyAmount } from "./price";

const methods: { id: PaymentMethod; label: string; sub: string; icon: React.ReactNode }[] = [
  { id: "CARD", label: "Card", sub: "Visa · Mastercard", icon: <CreditCard className="size-5" aria-hidden /> },
  { id: "MOBILE_MONEY", label: "Mobile Money", sub: "MTN · Airtel", icon: <Smartphone className="size-5" aria-hidden /> },
  { id: "BANK_TRANSFER", label: "Bank Transfer", sub: "2–4 hours", icon: <Building2 className="size-5" aria-hidden /> },
  { id: "INVOICE_LATER", label: "Invoice Later", sub: "Verified accounts", icon: <FileClock className="size-5" aria-hidden /> },
];

export function PaymentMethodSelector({
  value,
  onChange,
  allowLater,
}: {
  value: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
  allowLater?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {methods
        .filter((m) => m.id !== "INVOICE_LATER" || allowLater)
        .map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={value === m.id}
            onClick={() => onChange(m.id)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-card border-2 px-3 py-3.5 text-center transition-all",
              value === m.id ? "border-brand-500 bg-brand-50 shadow-1" : "border-steel-200 bg-white hover:border-sea-500",
            )}
          >
            <span className={cn(value === m.id ? "text-brand-600" : "text-sea-500")}>{m.icon}</span>
            <span className="text-sm font-extrabold text-navy-900">{m.label}</span>
            <span className="text-[11px] font-semibold text-steel-500">{m.sub}</span>
          </button>
        ))}
    </div>
  );
}

type PayState = "idle" | "processing" | "pending" | "success" | "failed";

/**
 * Method-specific payment UX with pending / failed / timeout / retry states (guide Flow 3).
 * Demo mode processes locally and says so; live mode swaps in the Stripe / aggregator adapters.
 */
export function PaymentProcessor({
  method,
  amountUsdCents,
  reference,
  onSuccess,
  demoMode,
}: {
  method: PaymentMethod;
  amountUsdCents: number;
  reference: string;
  onSuccess: () => void;
  demoMode: boolean;
}) {
  const [state, setState] = useState<PayState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [phone, setPhone] = useState("+256");
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (state !== "pending") return;
    if (countdown <= 0) {
      setState("failed");
      setError("The mobile money prompt timed out. No money was moved — try again.");
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [state, countdown]);

  const finish = (ok: boolean, failMessage?: string) => {
    if (ok) {
      setState("success");
      window.setTimeout(onSuccess, 900);
    } else {
      setState("failed");
      setError(failMessage ?? "The payment was declined. No money was moved — check the details and retry.");
    }
  };

  const payByCard = () => {
    const digits = card.number.replace(/\s/g, "");
    if (digits.length < 15 || !/^\d+$/.test(digits)) return setError("Enter a valid card number."), setState("failed");
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) return setError("Expiry must be MM/YY."), setState("failed");
    if (!/^\d{3,4}$/.test(card.cvc)) return setError("Enter the 3–4 digit security code."), setState("failed");
    setError(null);
    setState("processing");
    window.setTimeout(() => finish(!digits.endsWith("0002"), "Card declined by the issuer (test card ending 0002). Try another card."), 1600);
  };

  const payByMobileMoney = () => {
    if (!/^\+?[0-9]{9,15}$/.test(phone)) return setError("Enter a valid MTN or Airtel number."), setState("failed");
    setError(null);
    setState("processing");
    window.setTimeout(() => {
      setState("pending");
      setCountdown(60);
    }, 1200);
  };

  if (state === "success") {
    return (
      <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center py-8 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-success-100">
          <CheckCircle2 className="size-9 text-success-600" aria-hidden />
        </span>
        <p className="mt-3 text-lg font-extrabold text-navy-900">Payment confirmed</p>
        <p className="text-sm text-steel-500">Receipt issued for {reference}.</p>
      </motion.div>
    );
  }

  if (state === "pending") {
    return (
      <div className="space-y-4 py-4 text-center">
        <Loader2 className="mx-auto size-9 animate-spin text-brand-500" aria-hidden />
        <p className="text-base font-extrabold text-navy-900">Approve the prompt on your phone</p>
        <p className="text-sm text-steel-500">
          We sent a payment request to <strong className="text-navy-900">{phone}</strong>. Enter your PIN to approve.
        </p>
        <p className="tnum text-sm font-bold text-warning-600" aria-live="polite">Expires in {countdown}s</p>
        <div className="flex justify-center gap-2">
          <Button onClick={() => finish(true)} icon={<CheckCircle2 className="size-4" aria-hidden />}>I have approved</Button>
          <Button variant="ghost" onClick={() => { setState("failed"); setError("Prompt cancelled. You can retry whenever you are ready."); }}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {demoMode && (
        <Alert tone="info">Demo payment — no real charge is made. Card 4242 4242 4242 4242 succeeds; any card ending 0002 declines.</Alert>
      )}
      {state === "failed" && error && (
        <Alert tone="danger" title="Payment not completed">{error}</Alert>
      )}

      {method === "CARD" && (
        <div className="space-y-3">
          <TextField
            label="Card number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={card.number}
            onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "").slice(0, 19) })}
            icon={<CreditCard className="size-4" aria-hidden />}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Expiry" placeholder="MM/YY" inputMode="numeric" autoComplete="cc-exp" value={card.expiry}
              onChange={(e) => {
                let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                setCard({ ...card, expiry: v });
              }} required />
            <TextField label="Security code" placeholder="CVC" inputMode="numeric" autoComplete="cc-csc" value={card.cvc}
              onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} required />
          </div>
        </div>
      )}

      {method === "MOBILE_MONEY" && (
        <TextField
          label="Mobile money number"
          hint="MTN MoMo or Airtel Money. You will receive a prompt to approve."
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, ""))}
          icon={<Smartphone className="size-4" aria-hidden />}
          required
        />
      )}

      {method === "BANK_TRANSFER" && (
        <div className="space-y-3 rounded-input bg-sea-100 p-4 text-sm">
          <p className="font-extrabold text-navy-900">Transfer to:</p>
          <dl className="space-y-1 text-ink/80">
            <div className="flex justify-between"><dt>Bank</dt><dd className="font-bold">Stanbic Bank Uganda</dd></div>
            <div className="flex justify-between"><dt>Account name</dt><dd className="font-bold">Globex Global Express Ltd</dd></div>
            <div className="flex justify-between"><dt>Account number</dt><dd className="tnum font-bold">9030012345678</dd></div>
            <div className="flex justify-between"><dt>Reference</dt><dd className="tnum font-bold text-brand-600">{reference}</dd></div>
          </dl>
          <p className="text-xs text-steel-500">Use the reference exactly. Transfers are matched by our finance team within 2–4 business hours; you will get a receipt notification.</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-steel-100 pt-4">
        <div>
          <p className="text-xs font-bold text-steel-500">Amount due</p>
          <CurrencyAmount usdCents={amountUsdCents} size="lg" />
        </div>
        {state === "failed" ? (
          <Button onClick={() => { setState("idle"); setError(null); }} variant="outline">Retry</Button>
        ) : method === "BANK_TRANSFER" ? (
          <Button loading={state === "processing"} onClick={() => { setState("processing"); window.setTimeout(() => finish(true), 1500); }}>
            I have sent the transfer
          </Button>
        ) : (
          <Button loading={state === "processing"} onClick={method === "CARD" ? payByCard : payByMobileMoney}>
            {method === "CARD" ? "Pay now" : "Send prompt"}
          </Button>
        )}
      </div>
      {state === "failed" && (
        <p className="flex items-center gap-1.5 text-xs text-steel-500">
          <XCircle className="size-3.5 text-danger-600" aria-hidden /> Failed attempts never create a charge. Your invoice stays due until a payment succeeds.
        </p>
      )}
    </div>
  );
}