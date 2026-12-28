"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DocenteEstudianteMateriaSelect } from "@/features/docente/components/docente-estudiante-materia-select";
import { DocenteMateriaSelect } from "@/features/docente/components/docente-materia-context-select";
import { DocenteFeedCard } from "@/features/docente/components/ui/docente-feed-card";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import { useEstudiantesMateriaDocente } from "@/features/docente/hooks/use-estudiantes-materia-docente";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { docenteAlertasMateriaSchema } from "@/schemas/docente-panel.schema";
import {
  crearAlertaDocente,
  fetchAlertasMateriaDocente,
} from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import type { z } from "zod";
import toast from "react-hot-toast";

import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

type AlertaItem = z.infer<typeof docenteAlertasMateriaSchema>["items"][number];
const getIdAlerta = (a: AlertaItem) => a.idAlerta;

export function DocenteAlertasPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocenteAlertasPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocenteAlertasPanelInner() {
  useContextoDocente();
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const setCurso = useDocenteStore((s) => s.setCurso);
  const [idMateria, setIdMateria] = useState<number | null>(
    useDocenteStore.getState().idMateria,
  );
  const [items, setItems] = useState<AlertaItem[]>([]);
  const [listo, setListo] = useState(false);
  const [idInscripcion, setIdInscripcion] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setCurso(null), 0);
    return () => window.clearTimeout(t);
  }, [setCurso]);

  const [form, setForm] = useState({
    motivo: "",
    nivel: "2",
    fecha: new Date().toISOString().slice(0, 10),
  });
  const { estudiantes } = useEstudiantesMateriaDocente(
    idMateria,
    gestion ?? undefined,
    curso,
  );

  const nombrePorInscripcion = useMemo(() => {
    const map = new Map<number, string>();
    for (const e of estudiantes) {
      map.set(e.idInscripcion, e.nombre);
    }
    return map;
  }, [estudiantes]);

  const cargar = useCallback(async () => {
    if (idMateria == null) return;
    setListo(false);
    try {
      const data = await fetchAlertasMateriaDocente(idMateria, {
        gestion: gestion ?? undefined,
        idGrado: curso?.idGrado,
        idParalelo: curso?.idParalelo,
      });
      setItems(data.items);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [curso, gestion, idMateria]);

  useCargarDatos(cargar, [cargar]);

  const cargado = listo && idMateria != null;
  useDestacarReferencia({
    ref,
    items,
    cargado,
    getId: getIdAlerta,
    limpiar,
  });
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    items,
    getIdAlerta,
  );

  const crear = async () => {
    if (idInscripcion == null) {
      toast.error("Elige un estudiante");
      return;
    }
    try {
      await crearAlertaDocente({
        motivo: form.motivo,
        fecha: form.fecha,
        nivel: Number(form.nivel),
        idInscripcion,
      });
      toast.success("Alerta registrada");
      setForm((f) => ({ ...f, motivo: "" }));
      setIdInscripcion(null);
      void cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader
        title="Alertas"
        subtitle="Seguimiento académico activo"
        filtros={<FiltroCursoDocente permitirTodos />}
      />
      <DocenteMateriaSelect value={idMateria} onChange={setIdMateria} />
      <div className="glass-card space-y-4 rounded-2xl border p-4">
        <p className="text-sm font-medium">Nueva alerta</p>
        <DocenteEstudianteMateriaSelect
          idMateria={idMateria}
          gestion={gestion ?? undefined}
          curso={curso}
          valueMode="inscripcion"
          value={idInscripcion}
          onChange={setIdInscripcion}
        />
        <div className="space-y-1">
          <label className="text-sm font-medium">Nivel (1–4)</label>
          <select
            className="max-w-xs rounded-lg border bg-background px-2 py-1.5 text-sm"
            value={form.nivel}
            onChange={(e) => setForm((f) => ({ ...f, nivel: e.target.value }))}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={String(n)}>
                Nivel {n}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Motivo</label>
          <Input
            value={form.motivo}
            onChange={(e) => setForm((f) => ({ ...f, motivo: e.target.value }))}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Fecha</label>
          <Input
            type="date"
            className="max-w-xs"
            value={form.fecha}
            onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))}
          />
        </div>
        <Button type="button" size="sm" onClick={() => void crear()}>
          Registrar alerta
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((a) => (
          <div key={a.idAlerta} {...propsReferencia(a.idAlerta)}>
            <DocenteFeedCard
              title={nombrePorInscripcion.get(a.idInscripcion) ?? `Inscripción ${a.idInscripcion}`}
              subtitle={a.motivo}
              fecha={a.fecha}
              chips={[
                {
                  label: `Nivel ${a.nivel}`,
                  variant: a.nivel >= 3 ? "warn" : "default",
                },
              ]}
            />
          </div>
        ))}
        {!items.length ? (
          <p className="text-sm text-muted-foreground">Sin alertas activas.</p>
        ) : null}
      </div>
    </div>
  );
}