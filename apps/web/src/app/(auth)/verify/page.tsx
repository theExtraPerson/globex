"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { Button, ButtonLink } from "@/design-system/button";
import { Alert } from "@/design-system/feedback";
import { OtpInput } from "@/design-system/field";

const DEMO_CODE = "123456";

export default function VerifyPage() {
  const { user } = useGlobex();
  const [error, setError] = useState<string | undefined>();
  const [cooldown, setCooldown] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  if (done || user?.verified) {
    return (
      <div className="rounded-card bg-white p-8 text-center shadow-2">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-100">
          <ShieldCheck className="size-9 text-success-600" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Phone verified</h1>
        <p className="mt-2 text-sm text-steel-500">
          Your account is verified. Higher shipping limits and invoice-later payments are unlocked.
        </p>
        <ButtonLink href="/app" size="lg" className="mt-6 w-full">Go to Dashboard</ButtonLink>
      </div>
    );
  }

  const onComplete = (code: string) => {
    if (code === DEMO_CODE) {
      setError(undefined);
      store.verifyPhone();
      setDone(true);
      toast.success("Phone number verified!");
    } else {
      setError("That code is incorrect. In demo mode the code is 123456.");
    }
  };

  return (
    <div className="rounded-card bg-white p-7 shadow-2 sm:p-8">
      <span className="flex size-12 items-center justify-center rounded-input bg-sea-100">
        <Smartphone className="size-6 text-sea-500" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Verify your phone</h1>
      <p className="mt-1 text-sm text-steel-500">
        We sent a 6-digit code to <strong className="tnum text-navy-900">{user?.phone ?? "your phone"}</strong>.
        Verification unlocks higher limits and pay-later options.
      </p>

      <div className="mt-6">
        <Alert tone="info">Demo mode: no SMS is sent. Enter <strong className="tnum">123456</strong> to verify.</Alert>
      </div>

      <div className="mt-6">
        <OtpInput onComplete={onComplete} error={error} />
      </div>

      <div className="mt-6 flex items-center justify-between text-sm">
        <Button
          variant="ghost"
          size="sm"
          disabled={cooldown > 0}
          onClick={() => {
            setCooldown(30);
            toast.info("Code re-sent", { description: "Demo mode: the code is still 123456." });
          }}
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </Button>
        <Link href="/app" className="text-xs font-bold text-steel-500 underline-offset-2 hover:underline">Skip for now</Link>
      </div>
      {!user && (
        <p className="mt-4 text-center text-xs text-steel-500">
          Verifying applies to your logged-in account. <Link href="/login" className="font-bold text-sea-500 hover:underline">Log in first</Link> if you have one.
        </p>
      )}
    </div>
  );
}