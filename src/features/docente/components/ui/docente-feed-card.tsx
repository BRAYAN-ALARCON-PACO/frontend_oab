import type { ReactNode } from "react";

import { ItemLista } from "@/components/shared/lista-tarjetas";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function DocenteFeedCard({
  title,
  subtitle,
  fecha,
  chips,
  children,
  className,
  destacado,
}: {
  title: string;
  subtitle?: string;
  fecha?: string;
  chips?: { label: string; variant?: "default" | "warn" | "ok" }[];
  children?: ReactNode;
  className?: string;
  destacado?: number | null;
}) {
  const meta = chips?.length ? (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <Badge
          key={c.label}
          variant={
            c.variant === "warn"
              ? "warning"
              : c.variant === "ok"
                ? "success"
                : "muted"
          }
        >
          {c.label}
        </Badge>
      ))}
    </div>
  ) : undefined;

  return (
    <ItemLista
      titulo={title}
      descripcion={subtitle}
      fecha={fecha}
      meta={meta}
      destacado={destacado}
      className={cn("glass-card glow-border border-border/60", className)}
    >
      {children}
    </ItemLista>
  );
}