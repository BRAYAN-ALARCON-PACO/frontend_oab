"use client";

import { ShieldCheck } from "lucide-react";

import { AuthAccessCard } from "@/features/auth/components/auth-access-card";
import { AuthFormColumn } from "@/features/auth/components/auth-form-column";
import { LoginForm } from "@/features/auth/components/login-form";
import { cn } from "@/lib/utils";

export function LoginFormPanel({ className }: { className?: string }) {
  return (
    <AuthFormColumn className={cn("min-h-0 max-lg:flex-none lg:h-full lg:min-h-0", className)}>
      <AuthAccessCard>
        <header className="login-access-header mb-4 space-y-1.5 text-center sm:mb-5 sm:text-left lg:mb-6">
          <p className="login-access-eyebrow mx-auto sm:mx-0">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
            <span>Portal institucional</span>
          </p>
          <div className="space-y-1">
            <h1 className="login-heading font-display text-xl font-extrabold tracking-tight sm:text-2xl lg:text-[1.65rem]">
              ¡Te damos la bienvenida!
            </h1>
            <p className="login-subheading text-[0.8125rem] leading-snug sm:text-sm sm:leading-relaxed">
              Ingresa con el usuario que te entregó la unidad educativa.
            </p>
          </div>
        </header>
        <LoginForm />
      </AuthAccessCard>
    </AuthFormColumn>
  );
}