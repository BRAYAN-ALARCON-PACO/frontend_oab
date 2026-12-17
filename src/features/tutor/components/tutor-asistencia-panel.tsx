"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { TutorAsistenciaCalendario } from "@/features/tutor/components/tutor-asistencia-calendario";
import type {
  AsistenciaTutor,
  EstadoAsistenciaTutor,
  ItemAsistenciaTutor,
} from "@/schemas/tutor-asistencia.schema";
import { urlBackendArchivo } from "@/lib/url-backend-archivo";
import { mensajeDesdeApi } from "@/lib/api-error";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

const ESTADOS: { value: "" | EstadoAsistenciaTutor; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "PRESENTE", label: "Presente" },
  { value: "ATRASO", label: "Atraso" },
  { value: "FALTA", label: "Falta" },
  { value: "PERMISO", label: "Con permiso" },
];

function etiquetaEstado(estado: EstadoAsistenciaTutor): string {
  const map: Record<EstadoAsistenciaTutor, string> = {
    PRESENTE: "Presente",
    ATRASO: "Atraso",
    FALTA: "Falta",
    PERMISO: "Permiso",
  };
  return map[estado];
}

function varianteEstado(
  estado: EstadoAsistenciaTutor,
): "success" | "warning" | "muted" | "default" {
  if (estado === "PRESENTE") return "success";
  if (estado === "ATRASO" || estado === "FALTA") return "warning";
  if (estado === "PERMISO") return "default";
  return "muted";
}

export function TutorAsistenciaPanel({ idEstudiante }: { idEstudiante: number }) {
  const [data, setData] = useState<AsistenciaTutor | null>(null);
  const [mes, setMes] = useState("");
  const [estado, setEstado] = useState<"" | EstadoAsistenciaTutor>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permisoDetalle, setPermisoDetalle] =
    useState<ItemAsistenciaTutor | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const respuesta = await tutorService.asistenciaEstudiante(idEstudiante);
      setData(respuesta);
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

  const itemsGestion = useMemo(() => {
    if (!data) return [];
    if (data.itemsGestion.length) return data.itemsGestion;
    return data.items;
  }, [data]);

  const itemsFiltrados = useMemo(() => {
    let lista = [...itemsGestion];
    if (mes) {
      lista = lista.filter((item) => item.fecha.startsWith(mes));
    }
    if (estado) {
      lista = lista.filter((item) => item.estado === estado);
    }
    return lista.sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [itemsGestion, mes, estado]);

  const tarjetas = useMemo(() => {
    const r = data?.resumen;
    if (!r) return [];
    return [
      { label: "Presentes", valor: r.presentes },
      { label: "Atrasos", valor: r.atrasos },
      { label: "Faltas", valor: r.faltas },
      { label: "Con permiso", valor: r.permisos },
      { label: "% asistencia", valor: `${r.porcentajeAsistencia.toFixed(2)}%` },
    ];
  }, [data?.resumen]);

  if (loading && !data) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-24 w-full" />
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
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {tarjetas.map((t) => (
          <Card key={t.label}>
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-muted-foreground">{t.label}</p>
              <p className="text-xl font-semibold tabular-nums">{t.valor}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Calendario de la gestión</CardTitle>
        </CardHeader>
        <CardContent>
          <TutorAsistenciaCalendario
            itemsGestion={itemsGestion}
            trimestres={data?.trimestres ?? []}
            periodoGestion={data?.periodoGestion ?? null}
            onPermiso={setPermisoDetalle}
          />
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-4">
        <div className="min-w-[160px] space-y-1.5">
          <Label htmlFor="filtro-mes">Mes (lista)</Label>
          <input
            id="filtro-mes"
            type="month"
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            value={mes}
            onChange={(e) => setMes(e.target.value)}
          />
        </div>
        <div className="min-w-[160px] space-y-1.5">
          <Label htmlFor="filtro-estado">Estado (lista)</Label>
          <select
            id="filtro-estado"
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            value={estado}
            onChange={(e) =>
              setEstado(e.target.value as "" | EstadoAsistenciaTutor)
            }
          >
            {ESTADOS.map((op) => (
              <option key={op.label} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registros</CardTitle>
        </CardHeader>
        <CardContent>
          {!itemsFiltrados.length ? (
            <p className="text-sm text-muted-foreground">
              No hay registros para los filtros seleccionados.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {itemsFiltrados.map((item) => (
                <li
                  key={item.idAsistencia}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0"
                >
                  <div>
                    <p className="font-medium tabular-nums">{item.fecha}</p>
                    <Badge variant={varianteEstado(item.estado)}>
                      {etiquetaEstado(item.estado)}
                    </Badge>
                  </div>
                  {item.estado === "PERMISO" && item.permiso ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setPermisoDetalle(item)}
                    >
                      Ver justificante
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Modal
        open={permisoDetalle != null}
        onClose={() => setPermisoDetalle(null)}
        title="Permiso justificante"
      >
        {permisoDetalle?.permiso ? (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Motivo: </span>
              {permisoDetalle.permiso.motivo}
            </p>
            <p>
              <span className="text-muted-foreground">Rango: </span>
              {permisoDetalle.permiso.fechaInicio} —{" "}
              {permisoDetalle.permiso.fechaFin}
            </p>
            <p>
              <span className="text-muted-foreground">Estado: </span>
              {permisoDetalle.permiso.estado}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={urlBackendArchivo(permisoDetalle.permiso.urlEvidencia)}
              alt="Evidencia del permiso"
              className={cn(
                "max-h-64 w-full rounded-lg border border-border object-contain",
              )}
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}