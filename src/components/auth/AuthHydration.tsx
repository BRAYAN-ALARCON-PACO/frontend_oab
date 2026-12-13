"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth.store";

export function AuthHydration() {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const syncSession = useAuthStore((s) => s.syncSession);
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);

  useEffect(() => {
    if (!hasHydrated) return;
    if (accessToken || refreshToken) {
      void syncSession();
    }
  }, [hasHydrated, accessToken, refreshToken, syncSession]);

  return null;
}