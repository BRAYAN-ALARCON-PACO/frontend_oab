"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Clock3,
  Filter,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { EstadisticaNeon } from "@/features/estudiante/components/ui/estadistica-neon";
import type {
  AdminOrientacionPanel,
  EstudianteOrientacionAdmin,
} from "@/schemas/admin-orientacion.schema";
import { fetchAdminOrientacionPanel } from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

const getIdInformeEstudiante = (e: EstudianteOrientacionAdmin) =>
  e.informe?.idInforme;

const selectClass =
  "rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground";

type FiltroEstado = "todos" | "COMPLETO" | "PARCIAL" | "SIN_INICIAR";

function formatearPuntaje(valor: number | null): string {
  if (valor == null) return "—";
  return valor.toFixed(2);
}

function badgeEstado(estado: EstudianteOrientacionAdmin["estadoTest"]) {
  const map = {
    COMPLETO: {
      label: "Test completo",
      className:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
      icon: CheckCircle2,
    },
    PARCIAL: {
      label: "En progreso",
      className:
        "bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/30",
      icon: Clock3,
    },
    SIN_INICIAR: {
      label: "Sin iniciar",
      className:
        "bg-muted text-muted-foreground border-border",
      icon: CircleDashed,
    },
  } as const;
  const cfg = map[estado];
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        cfg.className,
      )}
    >
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

function FilaEstudiante({ estudiante }: { estudiante: EstudianteOrientacionAdmin }) {
  const [abierto, setAbierto] = useState(false);

  const dimensionesPorTest = useMemo(() => {
    const mapa = new Map<string, typeof estudiante.dimensiones>();
    for (const d of estudiante.dimensiones) {
      const key = d.nombreTest;
      const lista = mapa.get(key) ?? [];
      lista.push(d);
      mapa.set(key, lista);
    }
    return [...mapa.entries()];
  }, [estudiante.dimensiones]);

  return (
    <article
      className="rounded-xl border border-border bg-card shadow-sm"
      {...(estudiante.informe
        ? propsReferencia(estudiante.informe.idInforme)
        : {})}
    >
      <button
        type="button"
        className="flex w-full flex-wrap items-center gap-3 p-4 text-left transition hover:bg-muted/40"
        onClick={() => setAbierto((v) => !v)}
      >
        <span className="text-muted-foreground">
          {abierto ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">{estudiante.nombre}</p>
          <p className="text-xs text-muted-foreground">
            Paralelo {estudiante.paralelo} · RUDE {estudiante.rude || "—"}
          </p>
        </div>
        <BarraProgreso porcentaje={estudiante.progresoGeneral} />
        <span className="w-14 text-right text-sm font-semibold tabular-nums">
          {estudiante.progresoGeneral}%
        </span>
        {badgeEstado(estudiante.estadoTest)}
        {estudiante.informe ? (
          <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-xs text-violet-800 dark:text-violet-200">
            Informe: {estudiante.informe.estado}
          </span>
        ) : null}
      </button>

      {abierto ? (
        <div className="space-y-6 border-t border-border px-4 pb-5 pt-4">
          <section>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Progreso por test
            </h4>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {estudiante.progreso.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Sin respuestas registradas.
                </p>
              ) : (
                estudiante.progreso.map((p) => (
                  <div
                    key={p.idTest}
                    className="rounded-lg border border-border/80 bg-muted/30 p-3"
                  >
                    <p className="text-sm font-medium">{p.nombreTest}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.respondidas}/{p.total} ítems · {p.porcentaje}%
                    </p>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${Math.min(p.porcentaje, 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {dimensionesPorTest.map(([nombreTest, dims]) => (
            <section key={nombreTest}>
              <h4 className="mb-3 font-display text-sm font-semibold">
                {nombreTest} — dimensiones
              </h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {dims.map((d) => (
                  <EstadisticaNeon
                    key={d.idDimension}
                    etiqueta={d.nombre}
                    valor={formatearPuntaje(d.puntaje)}
                    detalle={
                      d.completa
                        ? `Código ${d.codigo}`
                        : `${d.preguntasRespondidas}/${d.preguntasActivas} ítems`
                    }
                    destacado={d.completa}
                  />
                ))}
              </div>
            </section>
          ))}

          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <h4 className="mb-3 font-display text-sm font-semibold">
                Áreas académicas
              </h4>
              {estudiante.materias.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Sin puntajes por materia (test incompleto).
                </p>
              ) : (
                <div className="space-y-2">
                  {estudiante.materias.slice(0, 8).map((m, i) => (
                    <div
                      key={m.idMateria}
                      className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2 text-sm"
                    >
                      <span>
                        {i + 1}. {m.nombre}
                      </span>
                      <span className="font-mono font-semibold tabular-nums">
                        {m.puntaje.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <section>
              <h4 className="mb-3 font-display text-sm font-semibold">
                Carreras sugeridas
              </h4>
              {estudiante.carreras.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Sin ranking de carreras.
                </p>
              ) : (
                <div className="space-y-2">
                  {estudiante.carreras.slice(0, 6).map((c, i) => (
                    <div
                      key={c.idCarrera}
                      className="rounded-lg border border-border/70 px-3 py-2"
                    >
                      <p className="text-sm font-medium">
                        {i + 1}. {c.nombre}{" "}
                        <span className="font-mono text-xs text-muted-foreground">
                          ({c.puntaje.toFixed(2)})
                        </span>
                      </p>
                      {c.descripcion ? (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {c.descripcion}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function BarraProgreso({ porcentaje }: { porcentaje: number }) {
  return (
    <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-muted sm:block">
      <div
        className="h-full rounded-full bg-emerald-500 transition-all"
        style={{ width: `${Math.min(porcentaje, 100)}%` }}
      />
    </div>
  );
}

export function AdminOrientacionPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <AdminOrientacionPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function AdminOrientacionPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useAdminStore((s) => s.gestion);
  const [panel, setPanel] = useState<AdminOrientacionPanel | null>(null);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroEstado>("todos");
  const [paralelo, setParalelo] = useState<string>("todos");

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      const data = await fetchAdminOrientacionPanel(gestion ?? undefined);
      setPanel(data);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setCargando(false);
    }
  }, [gestion]);

  useCargarDatos(recargar, [recargar]);

  const estudiantesFiltrados = useMemo(() => {
    if (!panel) return [];
    const q = busqueda.trim().toLowerCase();
    return panel.estudiantes.filter((e) => {
      if (filtro !== "todos" && e.estadoTest !== filtro) return false;
      if (paralelo !== "todos" && e.paralelo !== paralelo) return false;
      if (!q) return true;
      return (
        e.nombre.toLowerCase().includes(q) ||
        e.rude.toLowerCase().includes(q)
      );
    });
  }, [panel, busqueda, filtro, paralelo]);

  const gestionLabel = panel?.gestion ?? gestion ?? "—";

  const cargado = !cargando && panel != null;
  const todosEstudiantes = panel?.estudiantes ?? [];
  useDestacarReferencia({
    ref,
    items: estudiantesFiltrados,
    cargado,
    getId: getIdInformeEstudiante,
    limpiar,
  });
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    todosEstudiantes,
    getIdInformeEstudiante,
  );

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader
        eyebrow="Sexto de secundaria"
        title="Orientación vocacional"
        subtitle="Estado del test, resultados por dimensiones, materias y carreras para todos los estudiantes de la gestión."
        badge={
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium">
            Gestión {gestionLabel}
            {panel ? ` · ${panel.etiquetaGrado}` : ""}
          </span>
        }
      />

      {panel ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <EstadisticaNeon etiqueta="Total estudiantes" valor={String(panel.resumen.total)} />
          <EstadisticaNeon
            etiqueta="Test completo"
            valor={String(panel.resumen.completaron)}
            destacado
          />
          <EstadisticaNeon
            etiqueta="En progreso"
            valor={String(panel.resumen.parciales)}
          />
          <EstadisticaNeon
            etiqueta="Sin iniciar"
            valor={String(panel.resumen.sinIniciar)}
            destacado={panel.resumen.sinIniciar > 0}
          />
          <EstadisticaNeon
            etiqueta="Pendientes (no completo)"
            valor={String(panel.resumen.pendientes)}
            destacado={panel.resumen.pendientes > 0}
          />
          <EstadisticaNeon
            etiqueta="Informes en revisión"
            valor={String(panel.resumen.informesEnRevision)}
            destacado={panel.resumen.informesEnRevision > 0}
          />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Buscar por nombre o RUDE…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 opacity-60" aria-hidden />
          <select
            className={cn(selectClass, "w-[180px]")}
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as FiltroEstado)}
          >
            <option value="todos">Todos los estados</option>
            <option value="COMPLETO">Test completo</option>
            <option value="PARCIAL">En progreso</option>
            <option value="SIN_INICIAR">Sin iniciar</option>
          </select>
        </div>
        <select
          className={cn(selectClass, "w-[140px]")}
          value={paralelo}
          onChange={(e) => setParalelo(e.target.value)}
        >
          <option value="todos">Todos</option>
          {(panel?.paralelos ?? []).map((p) => (
            <option key={p.idParalelo} value={p.nombre}>
              Paralelo {p.nombre}
            </option>
          ))}
        </select>
        <Button type="button" variant="outline" size="sm" onClick={() => void recargar()}>
          Actualizar
        </Button>
      </div>

      {cargando && !panel ? (
        <p className="text-sm text-muted-foreground">Cargando estudiantes…</p>
      ) : null}

      <div className="space-y-3">
        {estudiantesFiltrados.length === 0 && !cargando ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No hay estudiantes que coincidan con los filtros.
          </p>
        ) : (
          estudiantesFiltrados.map((e) => (
            <FilaEstudiante key={e.idInscripcion} estudiante={e} />
          ))
        )}
      </div>
    </div>
  );
}