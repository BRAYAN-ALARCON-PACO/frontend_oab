"use client";

import { ThemeControls } from "@/components/layout/theme-controls";
import { LoginForm } from "@/features/auth/components/login-form";
import { cn } from "@/lib/utils";

export function LoginFormPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "login-form-column relative flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8 lg:py-12",
        className,
      )}
    >
      <div className="absolute top-4 right-4 z-10 sm:top-6 sm:right-6">
        <ThemeControls size="panel" />
      </div>

      <div className="login-access-card w-full max-w-md p-[1px]">
        <div className="login-access-card-inner rounded-[calc(1rem-1px)] p-6 sm:p-9">
          <header className="login-access-header mb-8 space-y-2 text-center sm:text-left">
            <h1 className="login-heading text-2xl font-semibold tracking-tight sm:text-[1.65rem]">
              ¡Te damos la bienvenida!
            </h1>
            <p className="login-subheading text-sm leading-relaxed sm:text-[0.95rem]">
              Ingresa tus credenciales para acceder a la plataforma
            </p>
          </header>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}