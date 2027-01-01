"use client";

import { useCallback, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Card, CardContent } from "@/components/ui/card";
import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchLogActividad } from "@/services/admin.service";
import type { z } from "zod";
import type { adminLogSchema } from "@/schemas/admin-panel.schema";

type LogResp = z.infer<typeof adminLogSchema>;

export function AuditoriaPanel() {
  const [data, setData] = useState<LogResp | null>(null);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      setData(await fetchLogActividad(50, 0));
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useCargarDatos(cargar, [cargar]);

  return (
    <div className="space-y-6">
      <SectionHeader title="Auditoría" subtitle="Log de actividad del sistema" />
      <Card>
        <CardContent className="divide-y p-0">
          {loading ? (
            <p className="p-4 text-sm text-muted-foreground">Cargando…</p>
          ) : (
            data?.items.map((item) => (
              <div key={item.idLogActividad} className="px-4 py-3 text-sm">
                <p className="font-medium">
                  {item.accion} · {item.usuario?.username ?? item.idUsuario}
                </p>
                <p className="text-muted-foreground">{item.detalle}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(item.fecha).toLocaleString("es-BO")}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}