"use client";

import { useEffect, useState } from "react";

import { DocenteHorarioGrid } from "@/features/docente/components/ui/docente-horario-grid";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { fetchDocenteHorario } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

export function DocenteHorarioPanel() {
  const gestion = useDocenteStore((s) => s.gestion);
  const [bloques, setBloques] = useState<
    Awaited<ReturnType<typeof fetchDocenteHorario>>["bloques"]
  >([]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetchDocenteHorario(gestion ?? undefined);
        setBloques(res.bloques);
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion]);

  return (
    <div className="space-y-6">
      <DocenteSectionHeader
        title="Mi horario"
        subtitle={`Semana lectiva · Gestión ${gestion ?? "—"}`}
      />
      <DocenteHorarioGrid bloques={bloques} />
    </div>
  );
}