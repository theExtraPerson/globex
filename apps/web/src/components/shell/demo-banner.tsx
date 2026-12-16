"use client";

import { useEffect, useState } from "react";
import { FlaskConical, ServerOff, X } from "lucide-react";
import { probeApi } from "@/lib/api";
import { demoModeAllowed } from "@/lib/demo-mode";

/**
 * Honest mode disclosure:
 * - prod without NEXT_PUBLIC_DEMO_MODE: demo data is disabled; an unreachable
 *   API renders a "service unavailable" notice instead of fake data.
 * - dev (or explicit opt-in): unreachable API renders the demo notice.
 */
export function DemoBanner() {
  const [apiDown, setApiDown] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const demoAllowed = demoModeAllowed();

  useEffect(() => {
    let alive = true;
    probeApi().then((live) => {
      if (alive) setApiDown(!live);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!apiDown || dismissed) return null;

  const demo = demoAllowed;
  const Icon = demo ? FlaskConical : ServerOff;
  const copy = demo
    ? "Demo mode — the Globex API is offline, so your changes are saved in this browser. Connect the backend to go live."
    : "Service unavailable — we're experiencing technical difficulties. Please try again shortly.";

  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-navy-950 px-4 py-1.5 text-center text-[11px] font-semibold text-white/90">
      <Icon className="size-3.5 shrink-0 text-brand-500" aria-hidden />
      <span>{copy}</span>
      <button onClick={() => setDismissed(true)} aria-label="Dismiss notice" className="rounded p-0.5 hover:bg-white/15">
        <X className="size-3" aria-hidden />
      </button>
    </div>
  );
}

export function useDemoMode(): boolean {
  const [apiDown, setApiDown] = useState(false);
  useEffect(() => {
    let alive = true;
    probeApi().then((live) => {
      if (alive) setApiDown(!live);
    });
    return () => {
      alive = false;
    };
  }, []);
  return apiDown && demoModeAllowed();
}