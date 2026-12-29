"use client";

import { ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { ThemeControls } from "@/components/layout/theme-controls";
import { ShineBorder } from "@/components/ui/shine-border";
import { LoginForm } from "@/features/auth/components/login-form";
import { cn } from "@/lib/utils";

export function LoginFormPanel({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "login-form-column relative flex min-w-0 flex-col items-center justify-center px-4 py-4 max-lg:py-3.5 sm:px-8 lg:min-h-full lg:py-8",
        className,
      )}
    >
      <div className="login-form-ambient pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="login-form-ambient-orb login-form-ambient-orb--a" />
        <span className="login-form-ambient-orb login-form-ambient-orb--b" />
      </div>

      <div className="absolute top-4 right-4 z-10 hidden sm:top-6 sm:right-6 lg:block">
        <ThemeControls size="panel" />
      </div>

      <motion.div
        className="login-access-card-shell relative z-[1] w-full max-w-md"
        initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="login-access-card w-full overflow-hidden rounded-2xl">
          <ShineBorder
            borderWidth={2}
            duration={12}
            shineColor={[
              "var(--login-shine-1)",
              "var(--login-shine-2)",
              "var(--login-shine-3)",
            ]}
            className="rounded-2xl"
          />
          <div className="login-access-card-inner relative rounded-[calc(1rem-2px)] p-4 sm:p-6 lg:p-8">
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
          </div>
        </div>
      </motion.div>
    </div>
  );
}