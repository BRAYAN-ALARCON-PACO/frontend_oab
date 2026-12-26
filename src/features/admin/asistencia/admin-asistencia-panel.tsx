"use client";

import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import toast from "react-hot-toast";

import { AdminCursoFiltros } from "@/features/admin/components/admin-curso-filtros";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DocenteEstadoAsistenciaChip } from "@/features/docente/components/cursos/docente-estado-asistencia-chip";
import { mensajeDesdeApi } from "@/lib/api-error";
import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";
import {
  crearAsistenciaAdmin,
  fetchAdminAsistenciaParalelo,
  patchAsistenciaAdmin,
  type AdminAsistenciaParalelo,
} from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";

const ACCIONES = ["PRESENTE", "FALTA", "ATRASO"] as const;

type PermisoItem = {
  idPermiso: number;
  motivo: string;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
};

export function AdminAsistenciaPanel() {
  const gestion = useAdminStore((s) => s.gestion);
  const idGrado = useAdminStore((s) => s.idGrado);
  const idParalelo = useAdminStore((s) => s.idParalelo);
  const hoy = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [fecha, setFecha] = useState(hoy);
  const [busqueda, setBusqueda] = useState("");
  const [data, setData] = useState<AdminAsistenciaParalelo | null>(null);
  const [loading, setLoading] = useState(false);
  const [permisos, setPermisos] = useState<PermisoItem[]>([]);
  const [tab, setTab] = useState<"asistencia" | "permisos">("asistencia");

  const cargar = useCallback(async () => {
    if (idGrado == null || idParalelo == null) return;
    setLoading(true);
    try {
      setData(
        await fetchAdminAsistenciaParalelo(
          idGrado,
          idParalelo,
          fecha,
          gestion ?? undefined,
        ),
      );
      const { data: perms } = await api.get<
        | PermisoItem[]
        | { items: { permisos: PermisoItem[] }[] }
      >(
        API_ROUTES.admin.permisos({
          idGrado,
          idParalelo,
          gestion: gestion ?? undefined,
          alcance: "todos",
        }),
      );
      const items: PermisoItem[] = Array.isArray(perms)
        ? perms
        : perms.items.flatMap((row) => row.permisos ?? []);
      const uniq = new Map(items.map((p) => [p.idPermiso, p]));
      setPermisos([...uniq.values()]);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  }, [fecha, gestion, idGrado, idParalelo]);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    if (!data) return [];
    const q = busqueda.trim().toLowerCase();
    return data.estudiantes.filter(
      (e) => !q || e.nombre.toLowerCase().includes(q),
    );
  }, [busqueda, data]);

  async function marcar(
    idUsuarioEstudiante: number,
    estado: (typeof ACCIONES)[number],
    registro: { idAsistencia: number; estado: string } | null,
  ) {
    try {
      if (registro) {
        await patchAsistenciaAdmin(registro.idAsistencia, { estado });
      } else {
        await crearAsistenciaAdmin({
          fecha,
          estado,
          idUsuarioEstudiante,
          idMateria: null,
        });
      }
      await cargar();
      toast.success("Asistencia de ingreso guardada");
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  }

  async function resolverPermiso(id: number, estado: "APROBADO" | "RECHAZADO") {
    try {
      await api.patch(API_ROUTES.permiso.byId(id), {
        estado,
        ...(estado === "RECHAZADO"
          ? { motivoRechazo: "No cumple requisitos documentales" }
          : {}),
      });
      toast.success(estado === "APROBADO" ? "Permiso aprobado" : "Permiso rechazado");
      await cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Asistencia de ingreso"
        subtitle="Todos los estudiantes del paralelo · registro sin materia (ingreso)"
      />
      <AdminCursoFiltros />
      {idGrado == null || idParalelo == null ? (
        <p className="text-sm text-muted-foreground">
          Elige grado y paralelo para cargar la lista.
        </p>
      ) : null}
      {idGrado != null && idParalelo != null ? (
      <div className="flex gap-2">
        <Button
          type="button"
          variant={tab === "asistencia" ? "default" : "secondary"}
          size="sm"
          onClick={() => setTab("asistencia")}
        >
          Lista del día
        </Button>
        <Button
          type="button"
          variant={tab === "permisos" ? "default" : "secondary"}
          size="sm"
          onClick={() => setTab("permisos")}
        >
          Permisos
        </Button>
      </div>
      ) : null}

      {idGrado != null && idParalelo != null && tab === "asistencia" ? (
        <>
          <div className="flex flex-wrap gap-3">
            <Input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="max-w-[180px]"
            />
            <Input
              placeholder="Buscar por nombre…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="max-w-sm flex-1"
            />
          </div>
          {loading && !data ? (
            <p className="text-sm text-muted-foreground">Cargando…</p>
          ) : null}
          <ul className="space-y-2">
            {filtrados.map((est) => (
              <li
                key={est.idInscripcion}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm"
              >
                <span className="min-w-[140px] flex-1 font-medium">{est.nombre}</span>
                <span className="text-xs text-muted-foreground">{est.rude}</span>
                {est.registro ? (
                  <>
                    <DocenteEstadoAsistenciaChip
                      estado={est.registro.estado as "PRESENTE" | "FALTA" | "ATRASO" | "PERMISO"}
                    />
                    {ACCIONES.map((estado) => (
                      <Button
                        key={estado}
                        type="button"
                        size="sm"
                        variant="outline"
                        className="text-xs text-foreground"
                        onClick={() =>
                          void marcar(
                            est.idUsuarioEstudiante,
                            estado,
                            est.registro,
                          )
                        }
                      >
                        {estado}
                      </Button>
                    ))}
                  </>
                ) : (
                  ACCIONES.map((estado) => (
                    <Button
                      key={estado}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="text-xs text-foreground"
                      onClick={() =>
                        void marcar(est.idUsuarioEstudiante, estado, null)
                      }
                    >
                      {estado}
                    </Button>
                  ))
                )}
              </li>
            ))}
          </ul>
        </>
      ) : idGrado != null && idParalelo != null ? (
        <ul className="space-y-2">
          {permisos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin permisos para este curso.</p>
          ) : (
            permisos.map((p) => (
              <li
                key={p.idPermiso}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{p.motivo}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.fechaInicio} — {p.fechaFin} · {p.estado}
                  </p>
                </div>
                {p.estado === "PENDIENTE" ? (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void resolverPermiso(p.idPermiso, "APROBADO")}
                    >
                      Aprobar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => void resolverPermiso(p.idPermiso, "RECHAZADO")}
                    >
                      Rechazar
                    </Button>
                  </div>
                ) : null}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}