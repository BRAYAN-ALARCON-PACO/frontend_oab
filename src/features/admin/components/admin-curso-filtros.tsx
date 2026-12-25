"use client";

import { useEffect, useMemo, useState } from "react";

import { tipoDeNivelNombre } from "@/features/admin/lib/nivel-tipo";
import { fetchAdminContexto } from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";
import { cn } from "@/lib/utils";

const selectClass =
  "rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground";

export function AdminCursoFiltros({
  className,
  compact,
}: {
  className?: string;
  compact?: boolean;
}) {
  const gestion = useAdminStore((s) => s.gestion);
  const idNivel = useAdminStore((s) => s.idNivel);
  const idGrado = useAdminStore((s) => s.idGrado);
  const idParalelo = useAdminStore((s) => s.idParalelo);
  const setContexto = useAdminStore((s) => s.setContexto);

  const [niveles, setNiveles] = useState<
    Awaited<ReturnType<typeof fetchAdminContexto>>["niveles"]
  >([]);

  useEffect(() => {
    void fetchAdminContexto(gestion ?? undefined).then((ctx) => {
      setNiveles(ctx.niveles);
    });
  }, [gestion]);

  useEffect(() => {
    if (idGrado != null || !niveles.length) return;
    const nivel =
      niveles.find((n) => n.idNivel === idNivel) ??
      niveles.find((n) => tipoDeNivelNombre(n.nombre) === "secundaria") ??
      niveles[0];
    const g0 = nivel?.grados[0];
    if (!nivel || !g0) return;
    setContexto({
      idNivel: nivel.idNivel,
      idGrado: g0.idGrado,
      idParalelo: g0.paralelos[0]?.idParalelo ?? null,
    });
  }, [idGrado, idNivel, niveles, setContexto]);

  const nivelData = useMemo(
    () =>
      niveles.find((n) => n.idNivel === idNivel) ??
      niveles.find((n) => tipoDeNivelNombre(n.nombre) === "secundaria") ??
      niveles[0],
    [niveles, idNivel],
  );

  const grados = nivelData?.grados ?? [];
  const gradoActual =
    grados.find((g) => g.idGrado === idGrado) ?? grados[0];
  const paralelos = gradoActual?.paralelos ?? [];

  if (!grados.length) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        Sin grados para el nivel seleccionado.
      </p>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/30 p-3 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center",
        compact && "border-none bg-transparent p-0",
        className,
      )}
    >
      <label className="flex min-w-0 flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2">
        <span className="text-xs text-muted-foreground sm:text-sm">Grado</span>
        <select
          className={cn(selectClass, "w-full min-w-0 sm:max-w-[200px]")}
          value={gradoActual?.idGrado ?? ""}
          onChange={(e) => {
            const g = grados.find((x) => x.idGrado === Number(e.target.value));
            setContexto({
              idNivel: nivelData?.idNivel ?? null,
              idGrado: g?.idGrado ?? null,
              idParalelo: g?.paralelos[0]?.idParalelo ?? null,
            });
          }}
        >
          {grados.map((g) => (
            <option key={g.idGrado} value={g.idGrado}>
              {g.nombre}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2">
        <span className="text-xs text-muted-foreground sm:text-sm">Paralelo</span>
        <select
          className={cn(selectClass, "w-full min-w-0 sm:w-auto")}
          value={idParalelo ?? paralelos[0]?.idParalelo ?? ""}
          onChange={(e) =>
            setContexto({
              idParalelo: Number(e.target.value),
              idGrado: gradoActual?.idGrado ?? null,
              idNivel: nivelData?.idNivel ?? null,
            })
          }
        >
          {paralelos.map((p) => (
            <option key={p.idParalelo} value={p.idParalelo}>
              {p.nombre}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}