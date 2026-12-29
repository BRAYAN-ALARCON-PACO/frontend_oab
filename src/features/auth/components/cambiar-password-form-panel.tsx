"use client";

import { KeyRound } from "lucide-react";

import { AuthAccessCard } from "@/features/auth/components/auth-access-card";
import { AuthFormColumn } from "@/features/auth/components/auth-form-column";
import { CambiarPasswordForm } from "@/features/auth/components/cambiar-password-form";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";

export function CambiarPasswordFormPanel({ className }: { className?: string }) {
  const usuario = useAuthStore((s) => s.usuario);

  return (
    <AuthFormColumn
      compact
      className={cn(
        "login-cambiar-password-column min-h-0 max-lg:flex-none lg:h-full lg:min-h-0",
        className,
      )}
    >
      <AuthAccessCard innerClassName="login-cambiar-password-card-inner">
        <header className="login-access-header mb-3 space-y-1.5 text-center sm:mb-4 sm:text-left lg:mb-4">
          <p className="login-access-eyebrow mx-auto sm:mx-0">
            <KeyRound className="size-3.5 shrink-0" aria-hidden />
            <span>Acceso seguro</span>
          </p>
          <div className="space-y-1">
            <h1 className="login-heading font-display text-xl font-extrabold tracking-tight sm:text-2xl lg:text-[1.5rem]">
              Cambiar contraseña
            </h1>
            {usuario?.cambioPswd ? (
              <p className="login-subheading text-[0.8125rem] leading-snug text-amber-800 dark:text-amber-200 sm:text-sm">
                Debe actualizar su contraseña antes de continuar (primer ingreso o clave
                restablecida por un administrador).
              </p>
            ) : null}
          </div>
        </header>
        <CambiarPasswordForm />
      </AuthAccessCard>
    </AuthFormColumn>
  );
}