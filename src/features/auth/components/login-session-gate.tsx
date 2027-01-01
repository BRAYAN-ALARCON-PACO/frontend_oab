"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { avisos } from "@/lib/avisos";

import { LoginSesionActivaCard } from "@/features/auth/components/login-sesion-activa-card";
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
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarTarjetaSesion, setMostrarTarjetaSesion] = useState(false);
  const pasoRef = useRef(0);

  useEffect(() => {
    if (searchParams.get("passwordActualizada") === "1") {
      avisos.exito(MENSAJE_PASSWORD_ACTUALIZADA_LOGIN);
      const url = new URL(window.location.href);
      url.searchParams.delete("passwordActualizada");
      router.replace(url.pathname + url.search, { scroll: false });
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!hasHydrated) return;

    const paso = ++pasoRef.current;
    let activo = true;

    const tForm = window.setTimeout(() => {
      if (activo && pasoRef.current === paso) setMostrarFormulario(true);
    }, 8000);
    const tCard = window.setTimeout(() => {
      if (activo && pasoRef.current === paso) setMostrarTarjetaSesion(true);
    }, 2500);

    const hadStoredUser = useAuthStore.getState().usuario != null;
    const next = searchParams.get("next");

    void (async () => {
      try {
        if (hadStoredUser) {
          setComprobandoPersistido(true);
          await syncSession();
          if (!activo) return;
          const actual = useAuthStore.getState().usuario;
          if (actual) {
            router.replace(destinoTrasLogin(actual, next));
          }
        } else {
          const ok = await probeCookieSession();
          if (!activo) return;
          if (ok) {
            const actual = useAuthStore.getState().usuario;
            if (actual) {
              router.replace(destinoTrasLogin(actual, next));
            }
          }
        }
      } finally {
        if (activo && pasoRef.current === paso) {
          setComprobandoPersistido(false);
        }
      }
    })();

    return () => {
      activo = false;
      window.clearTimeout(tForm);
      window.clearTimeout(tCard);
    };
  }, [hasHydrated, syncSession, probeCookieSession, router, searchParams]);

  if (mostrarFormulario) {
    return children;
  }

  const mostrarTarjeta =
    usuario != null && (mostrarTarjetaSesion || !comprobandoPersistido);

  if (mostrarTarjeta) {
    return <LoginSesionActivaCard />;
  }

  if (comprobandoPersistido) {
    return (
      <p className="px-4 py-8 text-center text-sm text-muted-foreground">
        Comprobando sesión…
      </p>
    );
  }

  return children;
}