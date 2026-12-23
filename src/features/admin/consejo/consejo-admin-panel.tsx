"use client";

export const instant = false;

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { API_ROUTES } from "@/constants/api";
import { mensajeDesdeApi } from "@/lib/api-error";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";

type Reporte = {
  idConsejoReporte: number;
  fechaGeneracion: string;
  gestion: number;
  visibleDocentes: boolean;
  idTrimestre: number;
};

export function ConsejoAdminPanel() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [idTrimestre, setIdTrimestre] = useState("");
  const [gestion, setGestion] = useState(
    String(new Date().getFullYear()),
  );

  const cargar = async () => {
    const { data } = await api.get<Reporte[]>(API_ROUTES.consejo.list);
    setReportes(data);
  };

  useEffect(() => {
    void cargar().catch((e) => toast.error(mensajeDesdeApi(e)));
  }, []);

  const generar = async () => {
    try {
      await api.post(API_ROUTES.consejo.generar, {
        idTrimestre: Number(idTrimestre),
        gestion: Number(gestion),
      });
      toast.success("Reporte generado");
      await cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  };

  const toggleVisible = async (r: Reporte) => {
    try {
      await api.patch(API_ROUTES.consejo.actualizar(r.idConsejoReporte), {
        visibleDocentes: !r.visibleDocentes,
      });
      await cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <ConsejoIntro />
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border p-4">
        <label className="text-sm">
          Gestión
          <input
            className="mt-1 block rounded-lg border border-border px-2 py-1"
            value={gestion}
            onChange={(e) => setGestion(e.target.value)}
          />
        </label>
        <label className="text-sm">
          ID trimestre
          <input
            className="mt-1 block rounded-lg border border-border px-2 py-1"
            value={idTrimestre}
            onChange={(e) => setIdTrimestre(e.target.value)}
          />
        </label>
        <Button type="button" onClick={() => void generar()}>
          Generar consejo
        </Button>
      </div>
      <ul className="space-y-2 text-sm">
        {reportes.map((r) => (
          <li
            key={r.idConsejoReporte}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-4 py-3"
          >
            <span>
              #{r.idConsejoReporte} · {r.fechaGeneracion} · G{r.gestion} · T
              {r.idTrimestre}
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

function ConsejoIntro() {
  return (
    <p className="text-sm text-muted-foreground">
      Genera el reporte de consejo con estudiantes bajo 45 puntos por materia.
      Los docentes solo ven reportes visibles.
    </p>
  );
}