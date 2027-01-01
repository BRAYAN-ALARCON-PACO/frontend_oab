"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  estiloCategoria,
  ordenCategoria,
} from "@/features/docente/components/cursos/categoria-orden.util";
import { DocenteLibretaTabla } from "@/features/docente/components/cursos/docente-libreta-tabla";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { buildCursosHref } from "@/features/docente/components/cursos/docente-cursos-query";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { DocenteLibretaTrimestre } from "@/schemas/docente-panel.schema";
import {
  createActividadDocente,
  fetchCategoriasDocente,
  fetchLibretaTrimestre,
  saveEvaluacionesLote,
  type CrearActividadPayload,
} from "@/services/docente.service";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useDocenteStore } from "@/stores/docente.store";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { avisos } from "@/lib/avisos";

export function DocenteCursosTrimestreVista({
  idGrado,
  idParalelo,
  idMateria,
  idTrimestre,
}: {
  idGrado: number;
  idParalelo: number;
  idMateria: number;
  idTrimestre: number;
}) {
  const gestion = useDocenteStore((s) => s.gestion);
  const usuario = useAuthStore((s) => s.usuario);
  const idDocente = usuario?.idUsuario;
  const [libreta, setLibreta] = useState<DocenteLibretaTrimestre | null>(null);
  const [loading, setLoading] = useState(true);
  const [notasEdit, setNotasEdit] = useState<
    Record<number, Record<number, number | null>>
  >({});
  const [formPorCat, setFormPorCat] = useState<
    Record<number, { descripcion: string; puntajeMax: string; peso: string }>
  >({});
  const [categoriasBase, setCategoriasBase] = useState<
    { idCategoria: number; nombre: string; puntajeMax: number }[]
  >([]);

  useEffect(() => {
    void (async () => {
      try {
        const cats = await fetchCategoriasDocente(gestion ?? undefined);
        setCategoriasBase(
          cats
            .map((c) => ({
              idCategoria: c.idCategoria,
              nombre: c.nombre,
              puntajeMax: c.puntajeMax,
            }))
            .sort((a, b) => ordenCategoria(a.nombre) - ordenCategoria(b.nombre)),
        );
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion]);

  const categoriasVista = useMemo(() => {
    const porId = new Map<
      number,
      {
        idCategoria: number;
        nombre: string;
        puntajeMax: number;
        actividades: DocenteLibretaTrimestre["categorias"][0]["actividades"];
      }
    >();
    for (const c of categoriasBase) {
      porId.set(c.idCategoria, { ...c, actividades: [] });
    }
    for (const c of libreta?.categorias ?? []) {
      const prev = porId.get(c.idCategoria);
      porId.set(c.idCategoria, {
        idCategoria: c.idCategoria,
        nombre: c.nombre,
        puntajeMax: c.puntajeMax ?? prev?.puntajeMax ?? 0,
        actividades: c.actividades,
      });
    }
    return [...porId.values()].sort(
      (a, b) => ordenCategoria(a.nombre) - ordenCategoria(b.nombre),
    );
  }, [categoriasBase, libreta?.categorias]);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchLibretaTrimestre(
        idGrado,
        idParalelo,
        idMateria,
        idTrimestre,
        gestion ?? undefined,
      );
      setLibreta(data);
      setNotasEdit({});
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  }, [gestion, idGrado, idParalelo, idMateria, idTrimestre]);

  useCargarDatos(cargar, [cargar]);

  const titulo = useMemo(() => {
    if (!libreta) return "Libreta trimestral";
    return `${libreta.materia.nombre} · ${libreta.curso.grado} ${libreta.curso.paralelo} · ${libreta.trimestre.numero}° trimestre`;
  }, [libreta]);

  function onNotaChange(
    idInscripcion: number,
    idActividad: number,
    valor: number | null,
  ) {
    setNotasEdit((prev) => ({
      ...prev,
      [idInscripcion]: { ...(prev[idInscripcion] ?? {}), [idActividad]: valor },
    }));
  }

  async function agregarActividad(idCategoria: number) {
    if (!libreta || idDocente == null) return;
    const form = formPorCat[idCategoria] ?? {
      descripcion: "",
      puntajeMax: "100",
      peso: "100",
    };
    if (!form.descripcion.trim()) {
      avisos.error("Describe la actividad");
      return;
    }
    const payload: CrearActividadPayload = {
      descripcion: form.descripcion.trim(),
      prioridad: "MEDIA",
      puntajeMax: Number(form.puntajeMax) || 100,
      pesoPorcentaje: Number(form.peso) || 100,
      fecha: new Date().toISOString().slice(0, 10),
      idMateria,
      idUsuarioDocente: idDocente,
      idTrimestre,
      idCategoria,
      idGrado,
      idParalelo,
    };
    try {
      await createActividadDocente(payload, gestion ?? undefined);
      avisos.exito("Actividad creada");
      setFormPorCat((f) => ({
        ...f,
        [idCategoria]: { descripcion: "", puntajeMax: "100", peso: "100" },
      }));
      await cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }

  async function guardarPlanilla() {
    if (!libreta) return;
    const porActividad = new Map<number, { idInscripcion: number; nota: number }[]>();
    for (const fila of libreta.filas) {
      const edits = notasEdit[fila.idInscripcion] ?? {};
      for (const [idAct, nota] of Object.entries(edits)) {
        if (nota == null || Number.isNaN(nota)) continue;
        const idActividad = Number(idAct);
        const lista = porActividad.get(idActividad) ?? [];
        lista.push({ idInscripcion: fila.idInscripcion, nota });
        porActividad.set(idActividad, lista);
      }
    }
    if (porActividad.size === 0) {
      avisos.error("No hay cambios para guardar");
      return;
    }
    try {
      for (const [idActividad, items] of porActividad) {
        await saveEvaluacionesLote(
          { idActividad, items },
          gestion ?? undefined,
        );
      }
      avisos.exito("Planilla guardada");
      await cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }

  return (
    <PaginaAjustada>
      <div className="shrink-0 space-y-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1 text-muted-foreground">
          <Link href={buildCursosHref("portada", {})}>
            <ArrowLeft className="size-4" />
            Volver a mis cursos
          </Link>
        </Button>

        <DocenteSectionHeader
          eyebrow="Libreta"
          title={titulo}
          subtitle="SER · SABER · HACER y planilla de notas"
        />

        {loading && !libreta ? (
          <p className="text-sm text-muted-foreground">Cargando libreta…</p>
        ) : null}
      </div>

      {libreta ? (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <Accordion type="single" collapsible className="w-full shrink-0 rounded-xl border px-2">
            {categoriasVista.map((cat) => {
              const form = formPorCat[cat.idCategoria] ?? {
                descripcion: "",
                puntajeMax: "100",
                peso: "100",
              };
              const estilo = estiloCategoria(cat.nombre);
              return (
                <AccordionItem
                  key={cat.idCategoria}
                  value={String(cat.idCategoria)}
                  className={cn("border-l-4 px-1", estilo.borde)}
                >
                  <AccordionTrigger className="text-sm font-semibold uppercase tracking-wide">
                    <span
                      className={cn(
                        "mr-2 rounded-full border px-2 py-0.5 text-xs",
                        estilo.badge,
                      )}
                    >
                      {cat.nombre}
                    </span>
                    <span className="font-normal text-muted-foreground">
                      {cat.actividades.length} actividades · máx categoría{" "}
                      {cat.puntajeMax}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pb-4">
                    <ul className="space-y-1 text-sm">
                      {cat.actividades.length ? (
                        cat.actividades.map((a) => (
                          <li
                            key={a.idActividad}
                            className="flex flex-wrap items-baseline gap-2 rounded-md border border-white/5 px-2 py-1"
                          >
                            <span className="font-medium">{a.descripcion}</span>
                            <span className="text-xs text-muted-foreground">
                              Puntaje máx. {a.puntajeMax} · Peso {a.pesoPorcentaje}%
                            </span>
                          </li>
                        ))
                      ) : (
                        <li className="text-muted-foreground">
                          Aún no hay actividades en esta categoría.
                        </li>
                      )}
                    </ul>
                    <div
                      className={cn(
                        "grid gap-3 rounded-lg border border-dashed p-3 sm:grid-cols-2",
                        estilo.borde,
                        estilo.cabecera,
                      )}
                    >
                      <CampoActividad
                        label="Nombre de la actividad"
                        hint="Aparece como columna en la planilla (ej. Examen escrito)."
                        className="sm:col-span-2"
                      >
                        <Input
                          value={form.descripcion}
                          onChange={(e) =>
                            setFormPorCat((f) => ({
                              ...f,
                              [cat.idCategoria]: {
                                ...form,
                                descripcion: e.target.value,
                              },
                            }))
                          }
                        />
                      </CampoActividad>
                      <CampoActividad
                        label="Puntaje máximo"
                        hint="Nota más alta posible en esta actividad."
                      >
                        <Input
                          type="number"
                          value={form.puntajeMax}
                          onChange={(e) =>
                            setFormPorCat((f) => ({
                              ...f,
                              [cat.idCategoria]: {
                                ...form,
                                puntajeMax: e.target.value,
                              },
                            }))
                          }
                        />
                      </CampoActividad>
                      <CampoActividad
                        label="Peso en la categoría (%)"
                        hint={`Qué porcentaje del aporte de ${cat.nombre} representa.`}
                      >
                        <Input
                          type="number"
                          value={form.peso}
                          onChange={(e) =>
                            setFormPorCat((f) => ({
                              ...f,
                              [cat.idCategoria]: {
                                ...form,
                                peso: e.target.value,
                              },
                            }))
                          }
                        />
                      </CampoActividad>
                      <CampoActividad
                        label="Fecha"
                        hint="Se usa la fecha de hoy al crear."
                      >
                        <Input
                          type="date"
                          disabled
                          value={new Date().toISOString().slice(0, 10)}
                        />
                      </CampoActividad>
                      <div className="flex items-end sm:col-span-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => void agregarActividad(cat.idCategoria)}
                        >
                          Agregar a {cat.nombre}
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>

          <div className="flex shrink-0 justify-end">
            <Button type="button" onClick={() => void guardarPlanilla()}>
              Guardar planilla
            </Button>
          </div>

          <DocenteLibretaTabla
            ajustada
            data={{ categorias: categoriasVista, filas: libreta.filas }}
            notasEdit={notasEdit}
            onNotaChange={onNotaChange}
          />
        </div>
      ) : null}
    </PaginaAjustada>
  );
}

function CampoActividad({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1", className)}>
      <label className="text-xs font-semibold uppercase tracking-wide">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}