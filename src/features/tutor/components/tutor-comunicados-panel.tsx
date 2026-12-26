"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { nombreDocenteCorto } from "@/features/tutor/lib/horario-display";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { ComunicadosTutor } from "@/schemas/tutor-comunicados.schema";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import { tutorService } from "@/services/tutor.service";

type ItemComunicado = ComunicadosTutor["items"][number];
const getIdComunicado = (item: ItemComunicado) => item.idComunicado;

export function TutorComunicadosPanel({ idEstudiante }: { idEstudiante: number }) {
  return (
    <ReferenciaDestacadaSuspense>
      <TutorComunicadosPanelInner idEstudiante={idEstudiante} />
    </ReferenciaDestacadaSuspense>
  );
}

function TutorComunicadosPanelInner({ idEstudiante }: { idEstudiante: number }) {
  const { ref, limpiar } = useReferenciaDestacada();
  const [data, setData] = useState<ComunicadosTutor | null>(null);
  const [idMateria, setIdMateria] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const respuesta = await tutorService.comunicadosEstudiante(
        idEstudiante,
        idMateria ? Number(idMateria) : undefined,
      );
      setData(respuesta);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [idEstudiante, idMateria]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const items = useMemo(() => {
    const lista = data?.items ?? [];
    const q = busqueda.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter(
      (item) =>
        item.titulo.toLowerCase().includes(q) ||
        item.descripcion.toLowerCase().includes(q),
    );
  }, [data?.items, busqueda]);

  const todosCargados = data?.items ?? [];
  const cargado = !loading && error == null && data != null;
  useDestacarReferencia({
    ref,
    items,
    cargado,
    getId: getIdComunicado,
    limpiar,
  });
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    todosCargados,
    getIdComunicado,
  );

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
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <div className="flex flex-wrap gap-4">
        <div className="min-w-[180px] flex-1 space-y-1.5">
          <Label htmlFor="busqueda-comunicado">Buscar</Label>
          <Input
            id="busqueda-comunicado"
            placeholder="Título o descripción…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="min-w-[180px] space-y-1.5">
          <Label htmlFor="materia-comunicado">Materia</Label>
          <select
            id="materia-comunicado"
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            value={idMateria}
            onChange={(e) => setIdMateria(e.target.value)}
          >
            <option value="">Todas (del horario)</option>
            {(data?.materias ?? []).map((m) => (
              <option key={m.idMateria} value={m.idMateria}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!items.length ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No hay comunicados para el curso y filtros seleccionados.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.idComunicado} {...propsReferencia(item.idComunicado)}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{item.titulo}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {item.fechaEvento} · {item.horaEvento.slice(0, 5)} ·{" "}
                    {item.materia.nombre} · {nombreDocenteCorto(item.docente)}
                  </p>
                </CardHeader>
                <CardContent className="whitespace-pre-wrap text-sm text-muted-foreground">
                  {item.descripcion}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}