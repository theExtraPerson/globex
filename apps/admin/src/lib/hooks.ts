"use client";

import { useEffect, useSyncExternalStore } from "react";
import { adminStore, type AdminState } from "./admin-store";

export function useAdmin(): AdminState {
  useEffect(() => {
    adminStore.hydrate();
  }, []);
  return useSyncExternalStore(adminStore.subscribe, adminStore.getSnapshot, adminStore.getServerSnapshot);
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