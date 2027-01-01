"use client";

export const instant = false;

import { useCallback, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { API_ROUTES } from "@/constants/api";
import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchAdminContexto } from "@/services/admin.service";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { useAdminStore } from "@/stores/admin.store";

type Reporte = {
  idConsejoReporte: number;
  fechaGeneracion: string;
  gestion: number;
  visibleDocentes: boolean;
  idTrimestre: number;
};

export function ConsejoAdminPanel() {
  const gestionStore = useAdminStore((s) => s.gestion);
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [idTrimestre, setIdTrimestre] = useState<number | "">("");
  const [trimestres, setTrimestres] = useState<
    { idTrimestre: number; numero: number }[]
  >([]);
  const [gestion, setGestion] = useState(
    gestionStore ?? new Date().getFullYear(),
  );

  const cargar = async () => {
    const { data } = await api.get<Reporte[]>(API_ROUTES.consejo.list);
    setReportes(data);
  };

  const cargarTrimestres = useCallback(async () => {
    try {
      const ctx = await fetchAdminContexto(gestion);
      setTrimestres(
        ctx.trimestresGestion.map((t) => ({
          idTrimestre: t.idTrimestre,
          numero: t.numero,
        })),
      );
      if (ctx.trimestresGestion[0]) {
        setIdTrimestre((prev) =>
          prev === "" ? ctx.trimestresGestion[0]!.idTrimestre : prev,
        );
      }
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }, [gestion]);

  useCargarDatos(
    () => {
      void cargar().catch((e) => avisos.error(mensajeDesdeApi(e)));
    },
    [cargar],
  );

  useCargarDatos(cargarTrimestres, [cargarTrimestres]);

  const mapaTrimestre = new Map(
    trimestres.map((t) => [t.idTrimestre, t.numero]),
  );

  const generar = async () => {
    if (idTrimestre === "") return;
    try {
      await api.post(API_ROUTES.consejo.generar, {
        idTrimestre: Number(idTrimestre),
        gestion: Number(gestion),
      });
      avisos.exito("Reporte generado");
      await cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  };

  const toggleVisible = async (r: Reporte) => {
    try {
      await api.patch(API_ROUTES.consejo.actualizar(r.idConsejoReporte), {
        visibleDocentes: !r.visibleDocentes,
      });
      await cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Consejo de profesores"
        subtitle="Genera el reporte con estudiantes bajo 45 puntos por materia"
      />
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <label className="text-sm">
          Gestión
          <input
            className="mt-1 block rounded-lg border border-border bg-background px-2 py-1"
            value={gestion}
            onChange={(e) => setGestion(Number(e.target.value))}
          />
        </label>
        <label className="text-sm">
          Trimestre
          <select
            className="mt-1 block rounded-lg border border-border bg-background px-2 py-1"
            value={idTrimestre}
            onChange={(e) => setIdTrimestre(Number(e.target.value))}
          >
            {trimestres.map((t) => (
              <option key={t.idTrimestre} value={t.idTrimestre}>
                Trimestre {t.numero}
              </option>
            ))}
          </select>
        </label>
        <Button type="button" onClick={() => void generar()}>
          Generar consejo
        </Button>
      </div>
      <ul className="space-y-2 text-sm">
        {reportes.map((r) => (
          <li
            key={r.idConsejoReporte}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3"
          >
            <span>
              {r.fechaGeneracion} · Gestión {r.gestion} · Trimestre{" "}
              {mapaTrimestre.get(r.idTrimestre) ?? r.idTrimestre}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void toggleVisible(r)}
            >
              {r.visibleDocentes ? "Ocultar a docentes" : "Mostrar a docentes"}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}