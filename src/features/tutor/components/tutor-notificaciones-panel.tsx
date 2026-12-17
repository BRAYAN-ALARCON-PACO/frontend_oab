"use client";

import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import type {
  NotificacionMia,
  TipoNotificacionTutor,
} from "@/schemas/tutor-notificaciones.schema";
import { tutorService } from "@/services/tutor.service";

const TIPOS: { value: "" | TipoNotificacionTutor; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "SISTEMA", label: "Sistema" },
  { value: "ALERTA", label: "Alerta" },
  { value: "ANUNCIO", label: "Anuncio" },
  { value: "CITACION", label: "Citación" },
  { value: "COMUNICADO", label: "Comunicado" },
  { value: "PERMISO", label: "Permiso" },
  { value: "OBSERVACION", label: "Observación" },
  { value: "ASISTENCIA", label: "Asistencia" },
  { value: "CALIFICACION", label: "Calificación" },
];

export function TutorNotificacionesPanel() {
  const [items, setItems] = useState<NotificacionMia[]>([]);
  const [tipo, setTipo] = useState<"" | TipoNotificacionTutor>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await tutorService.misNotificaciones(tipo || undefined));
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [tipo]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  if (loading && !items.length) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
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
      <div className="max-w-xs space-y-1.5">
        <Label htmlFor="filtro-tipo-notif">Tipo</Label>
        <select
          id="filtro-tipo-notif"
          className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
          value={tipo}
          onChange={(e) =>
            setTipo(e.target.value as "" | TipoNotificacionTutor)
          }
        >
          {TIPOS.map((op) => (
            <option key={op.label} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>
      </div>

      {!items.length ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No hay notificaciones en la gestión actual.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((n) => (
            <li key={n.idNotificacion}>
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base">{n.titulo}</CardTitle>
                    <Badge variant="muted">{n.tipo}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{n.fecha}</p>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {n.mensaje}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}