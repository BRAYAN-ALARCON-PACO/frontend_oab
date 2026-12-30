"use client";

import type { ReactNode } from "react";

import { ThemeControls } from "@/components/layout/theme-controls";
import { cn } from "@/lib/utils";

type AuthFormColumnProps = {
  children: ReactNode;
  className?: string;
  compact?: boolean;
};

export function AuthFormColumn({
  children,
  className,
  compact,
}: AuthFormColumnProps) {
  return (
    <div
      className={cn(
        "login-form-column relative flex min-w-0 flex-col items-center justify-center overscroll-contain px-4 py-4 max-lg:py-3.5 sm:px-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:py-8",
        compact && "login-form-column--compact",
        className,
      )}
    >
      <div
        className="login-form-ambient pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <span className="login-form-ambient-orb login-form-ambient-orb--a" />
        <span className="login-form-ambient-orb login-form-ambient-orb--b" />
      </div>

      <div className="absolute top-4 right-4 z-10 hidden sm:top-6 sm:right-6 lg:block">
        <ThemeControls size="panel" />
      </div>

      {children}
    </div>
  );
}