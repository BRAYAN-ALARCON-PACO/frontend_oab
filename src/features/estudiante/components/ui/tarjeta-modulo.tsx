"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function TarjetaModulo({
  href,
  titulo,
  descripcion,
  icon: Icon,
  className,
}: {
  href: string;
  titulo: string;
  descripcion: string;
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "glass-card glow-border group flex items-center gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5",
        className,
      )}
    >
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-celeste-400/25 to-marino-900/10 text-celeste-500 dark:from-celeste-400/20 dark:to-marino-800/40 dark:text-celeste-300">
        <Icon className="size-6" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display font-semibold tracking-tight">{titulo}</p>
        <p className="text-sm text-muted-foreground">{descripcion}</p>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}