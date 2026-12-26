"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import {
  ETIQUETA_TIPO_NIVEL,
  tipoDeNivelNombre,
  type TipoNivelEscolar,
} from "@/features/admin/lib/nivel-tipo";
import { mensajeDesdeApi } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { fetchAdminContexto } from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";
import type { adminContextoSchema } from "@/schemas/admin-panel.schema";
import type { z } from "zod";

type AdminContexto = z.infer<typeof adminContextoSchema>;

const selectClass =
  "rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground";

export function AdminContextoBar() {
  const gestion = useAdminStore((s) => s.gestion);
  const idNivel = useAdminStore((s) => s.idNivel);
  const setContexto = useAdminStore((s) => s.setContexto);

  const [ctx, setCtx] = useState<AdminContexto | null>(null);
  const [tipoNivel, setTipoNivel] = useState<TipoNivelEscolar>("secundaria");

  useEffect(() => {
    void (async () => {
      try {
        const data = await fetchAdminContexto(gestion ?? undefined);
        setCtx(data);
        const g = gestion ?? data.gestionConsultada;
        if (gestion == null) {
          const tipos = data.niveles.map((n) => tipoDeNivelNombre(n.nombre));
          const preferido = tipos.includes("secundaria")
            ? "secundaria"
            : tipos.includes("primaria")
              ? "primaria"
              : "otro";
          const nivel =
            data.niveles.find(
              (n) => tipoDeNivelNombre(n.nombre) === preferido,
            ) ?? data.niveles[0];
          if (nivel) {
            setTipoNivel(tipoDeNivelNombre(nivel.nombre));
            setContexto({ gestion: g, idNivel: nivel.idNivel });
          } else {
            setContexto({ gestion: g });
          }
        }
      } catch (e) {
        toast.error(mensajeDesdeApi(e));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init remoto
  }, [gestion]);

  useEffect(() => {
    if (idNivel == null || !ctx) return;
    const n = ctx.niveles.find((x) => x.idNivel === idNivel);
    if (!n) return;
    const timer = window.setTimeout(() => {
      setTipoNivel(tipoDeNivelNombre(n.nombre));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [idNivel, ctx]);

  const gestiones = ctx?.gestionesDisponibles ?? [];

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end">
      <label className="flex min-w-0 flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2">
        <span className="text-xs text-muted-foreground sm:text-sm">Gestión</span>
        <select
          className={cn(selectClass, "w-full min-w-0 sm:w-auto")}
          value={gestion ?? ctx?.gestionConsultada ?? ""}
          onChange={(e) =>
            setContexto({
              gestion: Number(e.target.value),
            })
          }
        >
          {gestiones.length ? (
            gestiones.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))
          ) : (
            <option value={ctx?.gestionConsultada ?? new Date().getFullYear()}>
              {ctx?.gestionConsultada ?? new Date().getFullYear()}
            </option>
          )}
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2">
        <span className="text-xs text-muted-foreground sm:text-sm">Nivel</span>
        <select
          className={cn(selectClass, "w-full min-w-0 sm:w-auto")}
          value={tipoNivel}
          onChange={(e) => {
            const t = e.target.value as TipoNivelEscolar;
            setTipoNivel(t);
            const nivel = ctx?.niveles.find(
              (n) => tipoDeNivelNombre(n.nombre) === t,
            );
            setContexto({ idNivel: nivel?.idNivel ?? null });
          }}
        >
          {(["primaria", "secundaria"] as const).map((t) => (
            <option key={t} value={t}>
              {ETIQUETA_TIPO_NIVEL[t]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}