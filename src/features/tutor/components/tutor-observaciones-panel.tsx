"use client";

import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { nombreDocenteCorto } from "@/features/tutor/lib/horario-display";
import { mensajeDesdeApi } from "@/lib/api-error";
import type {
  ObservacionesTutor,
  TipoObservacionTutor,
} from "@/schemas/tutor-observaciones.schema";
import { tutorService } from "@/services/tutor.service";

const TIPOS: { value: "" | TipoObservacionTutor; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "FELICITACION", label: "Felicitación" },
  { value: "LEVE", label: "Leve" },
  { value: "GRAVE", label: "Grave" },
];

function badgeTipo(tipo: TipoObservacionTutor) {
  const variant =
    tipo === "FELICITACION" ? "success" : tipo === "GRAVE" ? "warning" : "muted";
  return <Badge variant={variant}>{tipo}</Badge>;
}

export function TutorObservacionesPanel({
  idEstudiante,
}: {
  idEstudiante: number;
}) {
  const [data, setData] = useState<ObservacionesTutor | null>(null);
  const [tipo, setTipo] = useState<"" | TipoObservacionTutor>("");
  const [idMateria, setIdMateria] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const respuesta = await tutorService.observacionesEstudiante(idEstudiante, {
        ...(tipo ? { tipo } : {}),
        ...(idMateria ? { idMateria: Number(idMateria) } : {}),
      });
      setData(respuesta);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [idEstudiante, tipo, idMateria]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const items = data?.items ?? [];
  const muestraCargaInicial = loading && !data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <div className="min-w-[160px] space-y-1.5">
          <Label htmlFor="filtro-tipo-obs">Tipo</Label>
          <select
            id="filtro-tipo-obs"
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            value={tipo}
            onChange={(e) =>
              setTipo(e.target.value as "" | TipoObservacionTutor)
            }
          >
            {TIPOS.map((op) => (
              <option key={op.label} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[180px] space-y-1.5">
          <Label htmlFor="filtro-materia-obs">Materia</Label>
          <select
            id="filtro-materia-obs"
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            value={idMateria}
            onChange={(e) => setIdMateria(e.target.value)}
          >
            <option value="">Todas</option>
            {(data?.materias ?? []).map((m) => (
              <option key={m.idMateria} value={m.idMateria}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ListaTarjetas
        items={items}
        claveDe={(item) => item.idObservacion}
        fechaDe={(item) => item.fecha}
        cargando={muestraCargaInicial}
        error={error}
        onReintentar={() => void cargar()}
        vacio={{
          titulo: "Sin observaciones",
          descripcion:
            "No hay observaciones en la gestión actual con estos filtros.",
        }}
        renderItem={(item) => (
          <ItemLista
            titulo={item.materia.nombre}
            descripcion={item.motivo}
            fecha={item.fecha}
            meta={
              <div className="flex flex-wrap items-center gap-2">
                {badgeTipo(item.tipo)}
                <span>{nombreDocenteCorto(item.docente)}</span>
              </div>
            }
          >
            <p className="whitespace-pre-wrap text-muted-foreground">
              {item.descripcion}
            </p>
          </ItemLista>
        )}
      />
    </div>
  );
}