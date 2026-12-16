"use client";

import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { CurrencyProvider } from "@globex/ui";

export function Providers({ children }: { children: ReactNode }) {
  // Ops console displays USD by default; staff switch is a settings follow-up.
  const [currency] = useState<"USD" | "UGX">("USD");

  return (
    <CurrencyProvider value={currency}>
      {children}
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            borderRadius: "12px",
            border: "1px solid #c9d4e0",
            fontFamily: "var(--font-sans)",
          },
        }}
      />
    </CurrencyProvider>
  );
}