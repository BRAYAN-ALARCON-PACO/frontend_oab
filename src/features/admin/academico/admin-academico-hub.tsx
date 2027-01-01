"use client";

import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cargoDe, CARGOS } from "@/features/admin/lib/cargos";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  cerrarAnual,
  cerrarTrimestre,
  fetchAdminContexto,
  reabrirTrimestre,
} from "@/services/admin.service";
import { useAuthStore } from "@/stores/auth.store";
import { useAdminStore } from "@/stores/admin.store";

type ResumenCierre = {
  gestion: number;
  total: number;
  promovidos: number;
  reprobados: number;
  egresados: number;
  revision: number;
};

export function AdminAcademicoHub() {
  const usuario = useAuthStore((s) => s.usuario);
  const puedeDireccion = cargoDe(usuario) === CARGOS.DIRECCION;
  const gestion = useAdminStore((s) => s.gestion);
  const [ctx, setCtx] = useState<Awaited<ReturnType<typeof fetchAdminContexto>> | null>(
    null,
  );
  const [simulacion, setSimulacion] = useState<{
    resumen: ResumenCierre;
    dryRun: boolean;
  } | null>(null);
  const [confirmEjecutar, setConfirmEjecutar] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setCtx(await fetchAdminContexto(gestion ?? undefined));
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }, [gestion]);

  useCargarDatos(cargar, [cargar]);

  const puedeCerrarAnio = useMemo(() => {
    const tris = ctx?.trimestresGestion ?? [];
    return tris.length >= 3 && tris.every((t) => !t.estado);
  }, [ctx]);

  const gestionActiva = gestion ?? ctx?.gestionConsultada ?? new Date().getFullYear();

  const simularCierre = async () => {
    setProcesando(true);
    try {
      const data = (await cerrarAnual(gestionActiva, true)) as {
        resumen: ResumenCierre;
        dryRun: boolean;
      };
      setSimulacion(data);
      avisos.exito("Simulación lista");
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setProcesando(false);
    }
  };

  const ejecutarCierre = async () => {
    setProcesando(true);
    try {
      const data = (await cerrarAnual(gestionActiva, false)) as {
        resumen: ResumenCierre;
      };
      setSimulacion({ resumen: data.resumen, dryRun: false });
      avisos.exito("Cierre de gestión ejecutado");
      setConfirmEjecutar(false);
      await cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Académico"
        subtitle={`Gestión ${ctx?.gestionConsultada ?? "…"} · trimestres y cierre anual`}
      />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Trimestres</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {ctx?.trimestresGestion.map((t) => (
            <div
              key={t.idTrimestre}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2"
            >
              <div>
                <p className="font-medium">
                  Trimestre {t.numero}{" "}
                  <span className="text-muted-foreground">
                    ({t.fechaIni} — {t.fechaFin})
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.estado ? "Habilitado (abierto)" : "Deshabilitado (cerrado)"}
                </p>
              </div>
              {puedeDireccion ? (
                <div className="flex gap-2">
                  {t.estado ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        void cerrarTrimestre(t.idTrimestre, {
                          forzar: false,
                          observacion: "Cierre desde panel admin",
                        })
                          .then(() => avisos.exito("Trimestre deshabilitado"))
                          .catch((e) => avisos.error(mensajeDesdeApi(e)))
                          .finally(() => void cargar())
                      }
                    >
                      Deshabilitar
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() =>
                        void reabrirTrimestre(
                          t.idTrimestre,
                          "Reapertura autorizada por Dirección",
                        )
                          .then(() => avisos.exito("Trimestre habilitado"))
                          .catch((e) => avisos.error(mensajeDesdeApi(e)))
                          .finally(() => void cargar())
                      }
                    >
                      Habilitar
                    </Button>
                  )}
                </div>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      {puedeCerrarAnio && puedeDireccion ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cierre de gestión {gestionActiva}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Los tres trimestres están cerrados. Promoción con nota ≥ 51 en
              todas las materias; 6° primaria pasa a 1° secundaria (mismo
              paralelo); 6° secundaria egresa.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={procesando}
                onClick={() => void simularCierre()}
              >
                Simular cierre
              </Button>
              <Button
                type="button"
                disabled={procesando || !simulacion}
                onClick={() => setConfirmEjecutar(true)}
              >
                Ejecutar cierre de año
              </Button>
            </div>
            {simulacion ? (
              <div className="grid gap-2 sm:grid-cols-5">
                {(
                  [
                    ["Total", simulacion.resumen.total],
                    ["Promovidos", simulacion.resumen.promovidos],
                    ["Reprobados", simulacion.resumen.reprobados],
                    ["Egresados", simulacion.resumen.egresados],
                    ["En revisión", simulacion.resumen.revision],
                  ] as const
                ).map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-center"
                  >
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-xl font-semibold tabular-nums">{val}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmEjecutar}
        title="Ejecutar cierre de año"
        description="Se crearán inscripciones de la gestión siguiente según promoción. ¿Continuar?"
        variante="destructiva"
        confirmLabel="Ejecutar"
        loading={procesando}
        onConfirm={() => void ejecutarCierre()}
        onCancel={() => setConfirmEjecutar(false)}
      />
    </div>
  );
}