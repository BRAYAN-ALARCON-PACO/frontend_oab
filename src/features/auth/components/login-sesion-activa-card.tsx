"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { AuthAccessCard } from "@/features/auth/components/auth-access-card";
import { Button } from "@/components/ui/button";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { nombreCompleto } from "@/lib/usuario-display";
import { useAuthStore } from "@/stores/auth.store";

export function LoginSesionActivaCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const usuario = useAuthStore((s) => s.usuario);
  const logout = useAuthStore((s) => s.logout);

  if (!usuario) return null;

  const next = searchParams.get("next");
  const destino = destinoTrasLogin(usuario, next);

  return (
    <AuthAccessCard>
      <div className="login-access-card-inner space-y-4 p-6 text-center sm:text-left">
        <header className="space-y-2">
          <h1 className="login-heading font-display text-xl font-extrabold tracking-tight">
            Sesión iniciada
          </h1>
          <p className="login-subheading text-sm text-muted-foreground">
            Ya tienes una sesión iniciada como{" "}
            <span className="font-medium text-foreground">
              {nombreCompleto(usuario)}
            </span>
            .
          </p>
        </header>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild className="flex-1">
            <Link href={destino}>Ir a mi panel</Link>
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={() => {
              void (async () => {
                await logout();
                router.refresh();
              })();
            }}
          >
            Cerrar sesión
          </Button>
        </div>
      </div>
    </AuthAccessCard>
  );
}