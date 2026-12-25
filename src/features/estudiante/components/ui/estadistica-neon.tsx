import { cn } from "@/lib/utils";

export function EstadisticaNeon({
  etiqueta,
  valor,
  detalle,
  destacado = false,
  className,
}: {
  etiqueta: string;
  valor: string;
  detalle?: string;
  destacado?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-card glow-border rounded-2xl p-4 transition-shadow",
        destacado && "ring-1 ring-celeste-400/40",
        className,
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {etiqueta}
      </p>
      <p className="mt-1 font-display text-xl font-bold tabular-nums tracking-tight sm:text-2xl lg:text-3xl">
        {valor}
      </p>
      {detalle ? (
        <p className="mt-1 text-xs text-muted-foreground">{detalle}</p>
      ) : null}
    </div>
  );
}