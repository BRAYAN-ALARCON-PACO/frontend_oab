"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useMemo } from "react";

import { useMigasDinamicas } from "@/components/layout/migas-context";
import { migasDesdeRuta } from "@/config/migas";
import type { ContextoNav } from "@/config/navegacion";
import type { NombreRol } from "@/constants/roles";
import { cn } from "@/lib/utils";

export function Migas({
  rol,
  ctx,
  className,
}: {
  rol: NombreRol;
  ctx: ContextoNav;
  className?: string;
}) {
  const pathname = usePathname();
  const dinamicas = useMigasDinamicas();
  const migas = useMemo(
    () => migasDesdeRuta(pathname, rol, ctx, dinamicas),
    [pathname, rol, ctx, dinamicas],
  );

  const visibles =
    migas.length > 2
      ? migas.slice(-2)
      : migas;

  return (
    <nav
      aria-label="Migas de pan"
      className={cn("min-w-0 flex-1", className)}
    >
      <ol className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
        {visibles.map((miga, i) => {
          const globalIndex = migas.length - visibles.length + i;
          const esPaginaActual = globalIndex === migas.length - 1;
          return (
            <Fragment key={`${miga.label}-${globalIndex}`}>
              {i > 0 ? (
                <span className="shrink-0 text-muted-foreground/60" aria-hidden>
                  /
                </span>
              ) : null}
              <li className="min-w-0 truncate">
                {miga.href && !esPaginaActual ? (
                  <Link
                    href={miga.href}
                    className="truncate hover:text-foreground"
                  >
                    {miga.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "truncate",
                      esPaginaActual &&
                        "text-base font-semibold text-foreground",
                    )}
                    aria-current={esPaginaActual ? "page" : undefined}
                  >
                    {miga.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}