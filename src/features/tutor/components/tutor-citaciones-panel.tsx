"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { nombreDocenteCorto } from "@/features/tutor/lib/horario-display";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { CitacionTutor } from "@/schemas/tutor-citaciones.schema";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

const getIdCitacion = (c: CitacionTutor) => c.idCitacion;

type TabCitacion = "proximas" | "historial";

function esHistorial(estado: CitacionTutor["estado"]) {
  return (
    estado === "ASISTIO" ||
    estado === "NO_ASISTIO" ||
    estado === "CANCELADO"
  );
}

function hoyCadenaLocal(): string {
  const hoy = new Date();
  const y = hoy.getFullYear();
  const m = String(hoy.getMonth() + 1).padStart(2, "0");
  const d = String(hoy.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function TutorCitacionesPanel({ idEstudiante }: { idEstudiante: number }) {
  return (
    <ReferenciaDestacadaSuspense>
      <TutorCitacionesPanelInner idEstudiante={idEstudiante} />
    </ReferenciaDestacadaSuspense>
  );
}

function TutorCitacionesPanelInner({ idEstudiante }: { idEstudiante: number }) {
  const { ref, limpiar } = useReferenciaDestacada();
  const [items, setItems] = useState<CitacionTutor[]>([]);
  const [tab, setTab] = useState<TabCitacion>("proximas");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await tutorService.citacionesEstudiante(idEstudiante);
      setItems(data.items);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [idEstudiante]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const hoy = useMemo(() => hoyCadenaLocal(), []);

  const proximas = useMemo(
    () =>
      items
        .filter(
          (c) => c.estado === "PROGRAMADA" && c.fechaCita >= hoy,
        )
        .sort((a, b) => a.fechaCita.localeCompare(b.fechaCita)),
    [items, hoy],
  );

  const historial = useMemo(
    () => items.filter((c) => esHistorial(c.estado)),
    [items],
  );

  const visibles = tab === "proximas" ? proximas : historial;

  const cargado = !loading && error == null;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    visibles,
    getIdCitacion,
  );

  const vacioTitulo =
    tab === "proximas"
      ? "Sin citaciones próximas"
      : "Sin historial de citaciones";
  const vacioDesc =
    tab === "proximas"
      ? "No hay citaciones programadas próximas."
      : "No hay citaciones en el historial de la gestión actual.";

  return (
    <div className="space-y-4">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <div
        className="inline-flex rounded-xl border border-border p-1"
        role="tablist"
        aria-label="Citaciones"
      >
        {(
          [
            { id: "proximas" as const, label: "Próximas" },
            { id: "historial" as const, label: "Historial" },
          ] as const
        ).map((op) => (
          <button
            key={op.id}
            type="button"
            role="tab"
            aria-selected={tab === op.id}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium",
              tab === op.id
                ? "bg-marino-900 text-white dark:bg-celeste-400 dark:text-marino-950"
                : "text-muted-foreground",
            )}
            onClick={() => setTab(op.id)}
          >
            {op.label}
          </button>
        ))}
      </div>

      <ListaTarjetas
        items={visibles}
        claveDe={(c) => c.idCitacion}
        fechaDe={(c) => c.fechaCita}
        referenciaId={ref}
        referenciaGetId={getIdCitacion}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={loading}
        error={error}
        onReintentar={() => void cargar()}
        vacio={{ titulo: vacioTitulo, descripcion: vacioDesc }}
        renderItem={(c) => {
          const esProxima = tab === "proximas";
          return (
            <ItemLista
              titulo={c.objetivo}
              descripcion={c.motivo}
              fecha={c.fechaCita}
              estado={{ tipo: "citacion", valor: c.estado }}
              meta={
                <span>
                  Emisión {c.fechaEmision} · {nombreDocenteCorto(c.docente)}
                </span>
              }
              destacado={c.idCitacion}
              className={cn(esProxima && "border-marino-600/40 bg-muted/20")}
            />
          );
        }}
      />
    </div>
  );
}