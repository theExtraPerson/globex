"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Currency } from "@globex/shared";

/**
 * Currency display context. Each app bridges its own settings store into
 * this provider (apps/web via Globex store, apps/admin via its session),
 * so shared price components stay store-agnostic.
 */
const CurrencyContext = createContext<Currency>("USD");

export function CurrencyProvider({ value, children }: { value: Currency; children: ReactNode }) {
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): Currency {
  return useContext(CurrencyContext);
}