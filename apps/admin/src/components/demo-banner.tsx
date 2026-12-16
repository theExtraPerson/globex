"use client";

import { useEffect, useState } from "react";
import { WifiOff, ServerOff } from "lucide-react";
import { demoModeAllowed } from "@/lib/demo-mode";

const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN ?? process.env.API_ORIGIN ?? "http://localhost:3000";

export function useDemoMode(): boolean {
  const [apiDown, setApiDown] = useState(false);
  useEffect(() => {
    let alive = true;
    const probe = async () => {
      try {
        const res = await fetch(`${API_ORIGIN}/api`, { signal: AbortSignal.timeout(2_500) });
        if (alive) setApiDown(!res.ok);
      } catch {
        if (alive) setApiDown(true);
      }
    };
    probe();
    return () => {
      alive = false;
    };
  }, []);
  return apiDown && demoModeAllowed();
}

export function DemoBanner() {
  const [apiDown, setApiDown] = useState(false);
  const demoAllowed = demoModeAllowed();

  useEffect(() => {
    let alive = true;
    const probe = async () => {
      try {
        const res = await fetch(`${API_ORIGIN}/api`, { signal: AbortSignal.timeout(2_500) });
        if (alive) setApiDown(!res.ok);
      } catch {
        if (alive) setApiDown(true);
      }
    };
    probe();
    return () => {
      alive = false;
    };
  }, []);

  if (!apiDown) return null;

  if (!demoAllowed) {
    // Production without demo mode: never show sample data as if it were real.
    return (
      <div className="fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-steel-800 px-4 py-1.5 text-center text-xs font-bold text-white">
        <ServerOff className="size-3.5 shrink-0" aria-hidden />
        Service unavailable — the API is offline. Sample data is disabled in production.
        <WifiOff className="hidden size-3.5 sm:block" aria-hidden />
      </div>
    );
  }

  return (
    <div className="fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-warning-600 px-4 py-1.5 text-center text-xs font-bold text-white">
      <ServerOff className="size-3.5 shrink-0" aria-hidden />
      Demo mode — NestJS API unreachable, showing sample operations data.
      <WifiOff className="hidden size-3.5 sm:block" aria-hidden />
    </div>
  );
}