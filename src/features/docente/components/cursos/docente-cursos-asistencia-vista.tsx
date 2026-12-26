"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DocenteEstadoAsistenciaChip } from "@/features/docente/components/cursos/docente-estado-asistencia-chip";
import { buildCursosHref } from "@/features/docente/components/cursos/docente-cursos-query";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { DocenteAsistenciaParalelo } from "@/schemas/docente-panel.schema";
import {
  crearAsistenciaDocente,
  fetchAsistenciaParaleloFecha,
  patchAsistenciaDocente,
  type EstadoAsistenciaDocente,
} from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";

const ACCIONES_DOCENTE: EstadoAsistenciaDocente[] = [
  "PRESENTE",
  "FALTA",
  "ATRASO",
];

export function DocenteCursosAsistenciaVista({
  idGrado,
  idParalelo,
  idMateria,
  fechaInicial,
}: {
  idGrado: number;
  idParalelo: number;
  idMateria?: number;
  fechaInicial?: string;
}) {
  const gestion = useDocenteStore((s) => s.gestion);
  const hoy = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [fecha, setFecha] = useState(fechaInicial ?? hoy);
  const [data, setData] = useState<DocenteAsistenciaParalelo | null>(null);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [editando, setEditando] = useState<Set<number>>(new Set());

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await fetchAsistenciaParaleloFecha(
        idGrado,
        idParalelo,
        fecha,
        gestion ?? undefined,
        idMateria,
      );
      setData(resp);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  }, [fecha, gestion, idGrado, idParalelo, idMateria]);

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
    estado: EstadoAsistenciaDocente,
    registro: { idAsistencia: number; estado: EstadoAsistenciaDocente } | null,
  ) {
    try {
      if (registro) {
        await patchAsistenciaDocente(registro.idAsistencia, { estado });
      } else {
        const creado = await crearAsistenciaDocente({
          fecha,
          estado,
          idUsuarioEstudiante,
        });
        registro = {
          idAsistencia: creado.idAsistencia,
          estado: creado.estado,
        };
      }
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          estudiantes: prev.estudiantes.map((est) =>
            est.idUsuarioEstudiante === idUsuarioEstudiante
              ? { ...est, registro: { idAsistencia: registro!.idAsistencia, estado } }
              : est,
          ),
        };
      });
      setEditando((s) => {
        const next = new Set(s);
        next.delete(idUsuarioEstudiante);
        return next;
      });
      toast.success("Asistencia guardada");
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  }

  return (
    <div className="space-y-6">
      <VolverPortadaLink />
      <DocenteSectionHeader
        eyebrow="Asistencia"
        title={`Curso ${data ? `${data.idGrado}/${data.idParalelo}` : "…"}`}
        subtitle="Permiso lo registra dirección. Aquí solo presente, falta o atraso."
      />

      <div className="flex flex-wrap items-center gap-3">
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
        <p className="text-sm text-muted-foreground">Cargando lista…</p>
      ) : null}

      <ul className="space-y-2">
        {filtrados.map((est) => {
          const esPermisoDir = est.registro?.estado === "PERMISO";
          const enEdicion = editando.has(est.idUsuarioEstudiante);
          const tieneRegistro =
            est.registro != null && !enEdicion && !esPermisoDir;
          return (
            <li
              key={est.idInscripcion}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2.5 text-sm backdrop-blur-sm"
            >
              <span className="min-w-[140px] flex-1 font-medium">{est.nombre}</span>
              <span className="text-xs text-muted-foreground">{est.rude}</span>
              {esPermisoDir && est.registro ? (
                <>
                  <DocenteEstadoAsistenciaChip estado="PERMISO" />
                  <span className="text-xs text-muted-foreground">
                    Registrado por dirección
                  </span>
                </>
              ) : tieneRegistro ? (
                <>
                  <DocenteEstadoAsistenciaChip estado={est.registro!.estado} />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setEditando((s) => new Set(s).add(est.idUsuarioEstudiante))
                    }
                  >
                    Cambiar
                  </Button>
                </>
              ) : (
                ACCIONES_DOCENTE.map((estado) => (
                  <Button
                    key={estado}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="text-xs"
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
                ))
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function VolverPortadaLink() {
  return (
    <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1 text-muted-foreground">
      <Link href={buildCursosHref("portada", {})}>
        <ArrowLeft className="size-4" />
        Volver a mis cursos
      </Link>
    </Button>
  );
}