"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import type { AlertaEstudianteItem } from "@/schemas/estudiante-alertas.schema";
import { mensajeDesdeApi } from "@/lib/api-error";
import { estudianteService } from "@/services/estudiante.service";
import { cn } from "@/lib/utils";

const getIdAlerta = (a: AlertaEstudianteItem) => a.idAlerta;

export function EstudianteAlertasPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <EstudianteAlertasPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function EstudianteAlertasPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const [items, setItems] = useState<AlertaEstudianteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [soloActivas, setSoloActivas] = useState(true);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await estudianteService.misAlertas());
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const visibles = useMemo(() => {
    const ordenadas = [...items].sort((a, b) => b.fecha.localeCompare(a.fecha));
    if (!soloActivas) return ordenadas;
    return ordenadas.filter((a) => a.estado);
  }, [items, soloActivas]);

  const cargado = !loading && error == null;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    visibles,
    getIdAlerta,
  );

  return (
    <div className="space-y-4">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 rounded border-border"
          checked={soloActivas}
          onChange={(e) => setSoloActivas(e.target.checked)}
        />
        Solo alertas activas
      </label>

      <ListaTarjetas
        items={visibles}
        claveDe={(a) => a.idAlerta}
        fechaDe={(a) => a.fecha}
        referenciaId={ref}
        referenciaGetId={getIdAlerta}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={loading}
        error={error}
        onReintentar={() => void cargar()}
        vacio={{
          titulo: "No hay alertas",
          descripcion: "No hay alertas para mostrar con los filtros actuales.",
        }}
        renderItem={(alerta) => (
          <ItemLista
            titulo="Alerta académica"
            descripcion={alerta.motivo}
            fecha={alerta.fecha}
            estado={{ tipo: "alerta", valor: alerta.nivel }}
            destacado={alerta.idAlerta}
            className={cn(!alerta.estado && "opacity-70")}
          >
            {!alerta.estado ? (
              <p className="text-xs text-muted-foreground">Cerrada</p>
            ) : null}
          </ItemLista>
        )}
      />
    </div>
  );
}