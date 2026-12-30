"use client";

import { Check, X } from "lucide-react";

import { PASSWORD_FUERTE } from "@/constants/auth";
import { cn } from "@/lib/utils";

const rules = [
  { test: (v: string) => v.length >= 8, label: "Mínimo 8 caracteres" },
  { test: (v: string) => v.length <= 72, label: "Máximo 72 caracteres" },
  { test: (v: string) => /[a-z]/.test(v), label: "Una minúscula" },
  { test: (v: string) => /[A-Z]/.test(v), label: "Una mayúscula" },
  { test: (v: string) => /\d/.test(v), label: "Un número" },
  { test: (v: string) => /[@$!%*?&]/.test(v), label: "Un símbolo (@$!%*?&)" },
  { test: (v: string) => PASSWORD_FUERTE.test(v), label: "Cumple política completa" },
];

export function PasswordRequirements({ value }: { value: string }) {
  return (
    <ul className="login-password-requirements grid gap-1.5 text-xs sm:grid-cols-2">
      {rules.map((rule) => {
        const ok = value ? rule.test(value) : false;
        return (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-1.5",
              ok ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground",
            )}
          >
            {ok ? <Check className="size-3.5" /> : <X className="size-3.5 opacity-60" />}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}