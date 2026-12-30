"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth.store";

export function AuthHydration() {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const syncSession = useAuthStore((s) => s.syncSession);

  useEffect(() => {
    if (!hasHydrated) return;
    if (useAuthStore.getState().usuario == null) return;
    void syncSession();
  }, [hasHydrated, syncSession]);

  return null;
}