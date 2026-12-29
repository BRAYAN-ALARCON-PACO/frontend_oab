"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";

import { MENSAJE_PASSWORD_ACTUALIZADA_LOGIN } from "@/constants/auth";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { useAuthStore } from "@/stores/auth.store";

type LoginSessionGateProps = {
  children: ReactNode;
};

export function LoginSessionGate({ children }: LoginSessionGateProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const usuario = useAuthStore((s) => s.usuario);
  const syncSession = useAuthStore((s) => s.syncSession);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (searchParams.get("passwordActualizada") === "1") {
      toast.success(MENSAJE_PASSWORD_ACTUALIZADA_LOGIN);
      const url = new URL(window.location.href);
      url.searchParams.delete("passwordActualizada");
      router.replace(url.pathname + url.search, { scroll: false });
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!hasHydrated) return;

    let activo = true;

    void (async () => {
      await syncSession();
      if (!activo) return;

      const actual = useAuthStore.getState().usuario;
      if (actual) {
        const next = searchParams.get("next");
        router.replace(destinoTrasLogin(actual, next));
        return;
      }

      setChecked(true);
    })();

    return () => {
      activo = false;
    };
  }, [hasHydrated, syncSession, router, searchParams]);

  if (!hasHydrated || !checked || usuario) {
    return null;
  }

  return children;
}