"use client";

import { useEffect, useSyncExternalStore } from "react";
import { store, type GlobexState } from "./store";
import type { Currency } from "./utils";

export function useGlobex(): GlobexState {
  useEffect(() => {
    store.hydrate();
  }, []);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

export function useCurrency(): Currency {
  const state = useGlobex();
  return state.user?.settings.currency ?? state.guestCurrency ?? "USD";
}

export function useMounted(): boolean {
  const mounted = useSyncExternalStore(
    (cb) => {
      cb();
      return () => {};
    },
    () => true,
    () => false,
  );
  return mounted;
}