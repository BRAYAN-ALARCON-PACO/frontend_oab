"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatearRangoHora,
  indiceDiaSemana,
  nombreDocenteCorto,
} from "@/features/tutor/lib/horario-display";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { BloqueHorario } from "@/schemas/tutor-dashboard.schema";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

const DIAS_LABEL = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;

export function TutorHorarioPanel({ idEstudiante }: { idEstudiante: number }) {
  const [bloques, setBloques] = useState<BloqueHorario[]>([]);
  const [curso, setCurso] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diaMovil, setDiaMovil] = useState(0);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await tutorService.horarioEstudiante(idEstudiante);
      setBloques(data.bloques);
      setCurso(
        data.curso
          ? `${data.curso.grado} ${data.curso.paralelo}`
          : null,
      );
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

  const porDia = useMemo(() => {
    const mapa = new Map<number, BloqueHorario[]>();
    for (const bloque of bloques) {
      const idx = indiceDiaSemana(bloque.dia);
      if (!mapa.has(idx)) mapa.set(idx, []);
      mapa.get(idx)!.push(bloque);
    }
    for (const lista of mapa.values()) {
      lista.sort((a, b) => a.horaIni.localeCompare(b.horaIni));
    }
    return mapa;
  }, [bloques]);

  const diasConClase = useMemo(() => {
    const indices = [...porDia.keys()].filter((i) => i <= 5).sort((a, b) => a - b);
    return indices.length ? indices : [0, 1, 2, 3, 4];
  }, [porDia]);

  const hoyIndice = useMemo(() => {
    const hoy = new Date().getDay();
    if (hoy === 0) return -1;
    if (hoy === 6) return 5;
    return hoy - 1;
  }, []);

  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          {error}
        </CardContent>
      </Card>
    );
  }

  if (!curso || bloques.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Horario semanal</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          No hay horario registrado para la gestión actual.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Curso: {curso}</p>

      <div className="md:hidden">
        <div
          className="flex gap-1 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Día de la semana"
        >
          {diasConClase.map((idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={diaMovil === idx}
              className={cn(
                "shrink-0 rounded-lg px-3 py-2 text-sm font-medium",
                diaMovil === idx
                  ? "bg-marino-900 text-white dark:bg-celeste-400 dark:text-marino-950"
                  : "bg-muted text-muted-foreground",
                hoyIndice === idx && "ring-2 ring-marino-600/40",
              )}
              onClick={() => setDiaMovil(idx)}
            >
              {DIAS_LABEL[idx] ?? bloques.find((b) => indiceDiaSemana(b.dia) === idx)?.dia}
            </button>
          ))}
        </div>
        <ListaBloquesDia bloques={porDia.get(diaMovil) ?? []} />
      </div>

      <div className="hidden overflow-x-auto md:block">
        <div className="grid min-w-[640px] grid-cols-5 gap-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={cn(
                "rounded-xl border border-border p-2",
                hoyIndice === idx && "border-marino-600/50 bg-muted/30",
              )}
            >
              <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {DIAS_LABEL[idx]}
              </p>
              <ListaBloquesDia bloques={porDia.get(idx) ?? []} compacto />
            </div>
          ))}
        </div>
        {porDia.has(5) ? (
          <div className="mt-2 max-w-xs">
            <div className="rounded-xl border border-border p-2">
              <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                Sábado
              </p>
              <ListaBloquesDia bloques={porDia.get(5) ?? []} compacto />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ListaBloquesDia({
  bloques,
  compacto = false,
}: {
  bloques: BloqueHorario[];
  compacto?: boolean;
}) {
  if (!bloques.length) {
    return (
      <p className="py-4 text-center text-xs text-muted-foreground">Sin clases</p>
    );
  }
  return (
    <ul className="space-y-2">
      {bloques.map((bloque) => (
        <li
          key={`${bloque.idDia}-${bloque.horaIni}-${bloque.materia.idMateria}`}
          className={cn(
            "rounded-lg border border-border/80 bg-card p-2 text-sm",
            compacto && "p-1.5 text-xs",
          )}
        >
          <p className="font-medium">{bloque.materia.nombre}</p>
          <p className="text-muted-foreground">
            {formatearRangoHora(bloque.horaIni, bloque.horaFin)}
          </p>
          <p className="text-muted-foreground">
            {nombreDocenteCorto(bloque.docente)}
          </p>
        </li>
      ))}
    </ul>
  );
}
