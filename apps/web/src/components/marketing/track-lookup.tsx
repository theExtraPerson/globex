"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { DEMO_TRACKING_NUMBER } from "@/lib/demo-data";
import { Button } from "@/design-system/button";

export function TrackLookup({ initial = "", compact }: { initial?: string; compact?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) {
      toast.warning("Enter a tracking number first.", { description: `Try the demo reference ${DEMO_TRACKING_NUMBER}` });
      return;
    }
    router.push(`/track/${encodeURIComponent(v.toUpperCase())}`);
  };

  return (
    <form onSubmit={submit} className={compact ? "" : "rounded-card bg-white p-6 shadow-2"}>
      {!compact && (
        <>
          <h2 className="text-lg font-extrabold text-navy-900">Enter your tracking number</h2>
          <p className="mt-1 text-sm text-steel-500">It looks like GLX-XXXXXXX and is on your booking confirmation. No account needed.</p>
        </>
      )}
      <div className={compact ? "flex gap-2" : "mt-4 flex flex-col gap-2 sm:flex-row"}>
        <label htmlFor="track-lookup" className="sr-only">Tracking number</label>
        <input
          id="track-lookup"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={`e.g. ${DEMO_TRACKING_NUMBER}`}
          autoComplete="off"
          className="tnum h-12 min-w-0 flex-1 rounded-input border-2 border-steel-200 bg-white px-4 text-base font-bold placeholder:font-normal placeholder:text-steel-400 focus:border-brand-500 focus:outline-none"
        />
        <Button type="submit" size="lg">
          <Search className="size-4" aria-hidden /> Track
        </Button>
      </div>
      {!compact && (
        <button
          type="button"
          onClick={() => setValue(DEMO_TRACKING_NUMBER)}
          className="mt-3 text-xs font-bold text-sea-500 underline-offset-2 hover:underline"
        >
          Try the demo reference {DEMO_TRACKING_NUMBER}
        </button>
      )}
    </form>
  );
}