"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import {
  fechaHoyLaPaz,
  rangoMesActualLaPaz,
} from "@/features/docente/lib/fecha-la-paz";
import { fetchPermisosCurso } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import { avisos } from "@/lib/avisos";

import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

type PermisoFila = {
  idPermiso: number;
  motivo: string;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  fechasAsistencia: string[];
  administrador: {
    nombre: string;
    paterno: string;
    materno: string;
  } | null;
};

type PermisoResp = {
  curso?: { grado: string; paralelo: string };
  items?: {
    nombre: string;
    permisos: PermisoFila[];
  }[];
};

type TarjetaPermiso = {
  estudiante: string;
  permiso: PermisoFila;
};

const getIdPermisoTarjeta = (t: TarjetaPermiso) => t.permiso.idPermiso;

type ModoFiltro = "todos" | "hoy" | "mes" | "dia" | "rango";

const PRESETS: { id: ModoFiltro; label: string; hint: string }[] = [
  { id: "todos", label: "Todos", hint: "Aprobados en la gestión" },
  { id: "hoy", label: "Hoy", hint: "Permisos que aplican hoy" },
  { id: "mes", label: "Este mes", hint: "Mes calendario actual (La Paz)" },
];

function nombreAdmin(
  a: { nombre: string; paterno: string; materno: string } | null,
) {
  if (!a) return "Sin registro de administrador";
  return [a.nombre, a.paterno, a.materno].filter(Boolean).join(" ");
}

function paramsDesdeModo(
  modo: ModoFiltro,
  fecha: string,
  desde: string,
  hasta: string,
): Parameters<typeof fetchPermisosCurso>[2] {
  switch (modo) {
    case "todos":
      return { alcance: "todos" };
    case "hoy":
      return { fecha: fechaHoyLaPaz() };
    case "mes": {
      const r = rangoMesActualLaPaz();
      return { desde: r.desde, hasta: r.hasta };
    }
    case "dia":
      return { fecha };
    case "rango":
      return {
        ...(desde ? { desde } : {}),
        ...(hasta ? { hasta } : {}),
      };
    default:
      return {};
  }
}

export function DocentePermisosPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocentePermisosPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocentePermisosPanelInner() {
  useContextoDocente();
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [data, setData] = useState<PermisoResp | null>(null);
  const [cargando, setCargando] = useState(false);
  const [modo, setModo] = useState<ModoFiltro>("hoy");
  const [fecha, setFecha] = useState(() => fechaHoyLaPaz());
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const subtituloFiltro = useMemo(() => {
    const p = PRESETS.find((x) => x.id === modo);
    if (p) return p.hint;
    if (modo === "dia") return `Día ${fecha}`;
    if (modo === "rango") return "Rango personalizado";
    return "";
  }, [fecha, modo]);

  const cargar = useCallback(async () => {
    if (!curso) return;
    setCargando(true);
    try {
      setData(
        (await fetchPermisosCurso(curso.idGrado, curso.idParalelo, {
          gestion: gestion ?? undefined,
          ...paramsDesdeModo(modo, fecha, desde, hasta),
        })) as PermisoResp,
      );
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setCargando(false);
    }
  }, [curso, fecha, desde, gestion, hasta, modo]);

  useCargarDatos(cargar, [cargar]);

  const tarjetas = useMemo(() => {
    const out: TarjetaPermiso[] = [];
    for (const row of data?.items ?? []) {
      for (const p of row.permisos ?? []) {
        out.push({ estudiante: row.nombre, permiso: p });
      }
    }
    return out;
  }, [data]);

  const cargado = curso != null && data != null && !cargando;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    tarjetas,
    getIdPermisoTarjeta,
  );

  if (!curso) {
    return (
      <p className="text-sm text-muted-foreground">Selecciona un curso.</p>
    );
  }

  const tituloCurso =
    data?.curso?.grado && data?.curso?.paralelo
      ? `${data.curso.grado} · Par. ${data.curso.paralelo}`
      : curso.label;

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader
        title="Permisos de asistencia"
        subtitle={`${tituloCurso} · Solo aprobados · ${subtituloFiltro}`}
        filtros={<FiltroCursoDocente />}
      />
      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">Vista rápida</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.id}
              type="button"
              size="sm"
              variant={modo === p.id ? "default" : "outline"}
              onClick={() => setModo(p.id)}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <p className="text-sm font-medium">Más filtros</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={modo === "dia" ? "default" : "outline"}
            onClick={() => setModo("dia")}
          >
            Día específico
          </Button>
          <Button
            type="button"
            size="sm"
            variant={modo === "rango" ? "default" : "outline"}
            onClick={() => setModo("rango")}
          >
            Rango de fechas
          </Button>
        </div>
        {modo === "dia" ? (
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Elegir día</label>
            <Input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="max-w-[200px]"
            />
          </div>
        ) : null}
        {modo === "rango" ? (
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Desde</label>
              <Input
                type="date"
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
                className="max-w-[200px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Hasta</label>
              <Input
                type="date"
                value={hasta}
                onChange={(e) => setHasta(e.target.value)}
                className="max-w-[200px]"
              />
            </div>
          </div>
        ) : null}
        {modo === "mes" ? (
          <p className={cn("text-xs text-muted-foreground")}>
            {(() => {
              const r = rangoMesActualLaPaz();
              return `Mostrando del ${r.desde} al ${r.hasta}`;
            })()}
          </p>
        ) : null}
      </div>
      <ListaTarjetas
        items={tarjetas}
        claveDe={(t) => t.permiso.idPermiso}
        fechaDe={(t) => t.permiso.fechaInicio}
        referenciaId={ref}
        referenciaGetId={getIdPermisoTarjeta}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={cargando}
        vacio={{
          titulo: "Sin permisos",
          descripcion: "No hay permisos aprobados para el filtro seleccionado.",
        }}
        renderItem={(t) => (
          <ItemLista
            titulo={t.estudiante}
            descripcion={t.permiso.motivo}
            fecha={t.permiso.fechaInicio}
            estado={{ tipo: "permiso", valor: t.permiso.estado }}
            destacado={t.permiso.idPermiso}
          >
            <p className="text-xs">
              {t.permiso.fechaInicio} → {t.permiso.fechaFin}
            </p>
            <p className="text-xs">
              Autorizado por: {nombreAdmin(t.permiso.administrador)}
            </p>
            {t.permiso.fechasAsistencia.length ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Días con permiso: {t.permiso.fechasAsistencia.join(", ")}
              </p>
            ) : null}
          </ItemLista>
        )}
      />
    </div>
  );
}