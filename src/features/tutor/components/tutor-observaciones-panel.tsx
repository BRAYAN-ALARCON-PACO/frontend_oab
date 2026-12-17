"use client";

import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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

function varianteTipo(tipo: TipoObservacionTutor) {
  if (tipo === "FELICITACION") return "success" as const;
  if (tipo === "GRAVE") return "warning" as const;
  return "muted" as const;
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

  if (loading && !data) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">{error}</CardContent>
      </Card>
    );
  }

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

      {!data?.items.length ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No hay observaciones en la gestión actual con estos filtros.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {data.items.map((item) => (
            <li key={item.idObservacion}>
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base">{item.materia.nombre}</CardTitle>
                    <Badge variant={varianteTipo(item.tipo)}>{item.tipo}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.fecha} · {nombreDocenteCorto(item.docente)}
                  </p>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p className="font-medium">{item.motivo}</p>
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {item.descripcion}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}