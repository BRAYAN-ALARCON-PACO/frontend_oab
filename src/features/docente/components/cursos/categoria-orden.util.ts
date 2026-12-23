const ORDEN: Record<string, number> = {
  ser: 1,
  saber: 2,
  hacer: 3,
  autoevaluacion: 4,
  autoevaluación: 4,
};

export function normalizarNombreCategoria(nombre: string): string {
  return nombre.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function ordenCategoria(nombre: string): number {
  return ORDEN[normalizarNombreCategoria(nombre)] ?? 99;
}

export const ESTILO_CATEGORIA: Record<
  string,
  { badge: string; borde: string; cabecera: string }
> = {
  ser: {
    badge: "bg-sky-500/20 text-sky-200 border-sky-400/40",
    borde: "border-sky-500/30",
    cabecera: "bg-sky-950/40",
  },
  saber: {
    badge: "bg-violet-500/20 text-violet-200 border-violet-400/40",
    borde: "border-violet-500/30",
    cabecera: "bg-violet-950/40",
  },
  hacer: {
    badge: "bg-amber-500/20 text-amber-100 border-amber-400/40",
    borde: "border-amber-500/30",
    cabecera: "bg-amber-950/30",
  },
  autoevaluacion: {
    badge: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
    borde: "border-emerald-500/30",
    cabecera: "bg-emerald-950/30",
  },
};

export function estiloCategoria(nombre: string) {
  const key = normalizarNombreCategoria(nombre);
  return (
    ESTILO_CATEGORIA[key] ?? {
      badge: "bg-muted text-muted-foreground border-border",
      borde: "border-border",
      cabecera: "bg-muted/30",
    }
  );
}