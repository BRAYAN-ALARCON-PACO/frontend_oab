"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SECCIONES_ESTUDIANTE } from "@/features/estudiante/lib/secciones";
import { cn } from "@/lib/utils";

export function EstudianteNavSecciones() {
  const pathname = usePathname();

  return (
    <nav
      className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 scrollbar-thin"
      aria-label="Secciones del panel"
    >
      {SECCIONES_ESTUDIANTE.map((seccion) => {
        const active =
          seccion.href === "/estudiante/dashboard"
            ? pathname === seccion.href
            : pathname === seccion.href ||
              pathname.startsWith(`${seccion.href}/`);
        const Icon = seccion.icon;
        return (
          <Link
            key={seccion.href}
            href={seccion.href}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm",
              active
                ? "border-celeste-400/50 bg-celeste-400/15 text-foreground shadow-sm dark:bg-celeste-400/10"
                : "border-transparent bg-muted/50 text-muted-foreground hover:border-border hover:bg-muted",
            )}
          >
            <Icon className="size-3.5 sm:size-4" aria-hidden />
            {seccion.label}
          </Link>
        );
      })}
    </nav>
  );
}