"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth.store";

export function AuthHydration() {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const syncSession = useAuthStore((s) => s.syncSession);
  const usuario = useAuthStore((s) => s.usuario);

  useEffect(() => {
    if (!hasHydrated) return;
    if (usuario) {
      void syncSession();
    }
  }, [hasHydrated, usuario, syncSession]);

  return null;
}