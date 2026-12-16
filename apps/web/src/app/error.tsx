"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg rounded-card bg-white p-8 text-center shadow-2">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-danger-100 text-danger-600">
          <TriangleAlert className="size-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-navy-900">Something went wrong on our side</h1>
        <p className="mt-2 text-sm text-steel-500">
          The page hit an unexpected error. Your data is safe — try again, and if it keeps happening, contact support with the reference below.
        </p>
        {error.digest && <p className="tnum mt-2 text-xs font-bold text-steel-400">Error reference: {error.digest}</p>}
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 rounded-input bg-brand-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-brand-600"
        >
          <RefreshCw className="size-4" aria-hidden /> Try again
        </button>
      </div>
    </main>
  );
}