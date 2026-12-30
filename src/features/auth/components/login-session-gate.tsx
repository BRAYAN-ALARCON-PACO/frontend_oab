"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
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
  const probeCookieSession = useAuthStore((s) => s.probeCookieSession);
  const [comprobandoPersistido, setComprobandoPersistido] = useState(false);
  const inicioSesionRef = useRef(false);

  useEffect(() => {
    if (searchParams.get("passwordActualizada") === "1") {
      toast.success(MENSAJE_PASSWORD_ACTUALIZADA_LOGIN);
      const url = new URL(window.location.href);
      url.searchParams.delete("passwordActualizada");
      router.replace(url.pathname + url.search, { scroll: false });
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!hasHydrated || inicioSesionRef.current) return;
    inicioSesionRef.current = true;

    let activo = true;
    const hadStoredUser = useAuthStore.getState().usuario != null;

    void (async () => {
      const next = searchParams.get("next");

      if (hadStoredUser) {
        setComprobandoPersistido(true);
        await syncSession();
        if (!activo) return;

        const actual = useAuthStore.getState().usuario;
        if (actual) {
          router.replace(destinoTrasLogin(actual, next));
          return;
        }
        setComprobandoPersistido(false);
        return;
      }

      const ok = await probeCookieSession();
      if (!activo) return;
      if (ok) {
        const actual = useAuthStore.getState().usuario;
        if (actual) {
          router.replace(destinoTrasLogin(actual, next));
        }
      }
    })();

    return () => {
      activo = false;
    };
  }, [hasHydrated, syncSession, probeCookieSession, router, searchParams]);

  if (comprobandoPersistido) {
    return (
      <p className="px-4 py-8 text-center text-sm text-muted-foreground">
        Comprobando sesión…
      </p>
    );
  }

  if (usuario) {
    return null;
  }

  return children;
}