"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";

import { DataTable, type ColumnaTabla } from "@/components/shared/data-table";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { TablaToolbar } from "@/components/shared/tabla-toolbar";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import {
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import { coincideTokensEnHaystack } from "@/lib/texto-busqueda";
import { fetchEstudiantesCurso } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

type EstudianteFila = {
  idInscripcion: number;
  idUsuarioEstudiante: number;
  nombre: string;
  rude: string;
};

export function DocenteEstudiantesPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocenteEstudiantesPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocenteEstudiantesPanelInner() {
  useContextoDocente();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [busqueda, setBusqueda] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [estudiantes, setEstudiantes] = useState<EstudianteFila[]>([]);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (!q) return;
    const next = new URLSearchParams(searchParams.toString());
    next.delete("q");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const cargar = useCallback(async () => {
    if (!curso) {
      setEstudiantes([]);
      setListo(true);
      return;
    }
    setListo(false);
    try {
      const res = await fetchEstudiantesCurso(
        curso.idGrado,
        curso.idParalelo,
        gestion ?? undefined,
      );
      setEstudiantes(res.estudiantes);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [curso, gestion]);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    if (!busqueda.trim()) return estudiantes;
    return estudiantes.filter((e) =>
      coincideTokensEnHaystack(`${e.nombre} ${e.rude}`, busqueda),
    );
  }, [estudiantes, busqueda]);

  const hayFiltros = Boolean(busqueda.trim());

  const columnas = useMemo((): ColumnaTabla<EstudianteFila>[] => {
    return [
      {
        id: "nombre",
        encabezado: "Estudiante",
        principal: true,
        ordenable: true,
        valorOrden: (e) => e.nombre,
        celda: (e) => e.nombre,
      },
      {
        id: "rude",
        encabezado: "RUDE",
        ordenable: true,
        valorOrden: (e) => e.rude,
        celda: (e) => <span className="font-mono text-xs">{e.rude}</span>,
      },
    ];
  }, []);

  return (
    <PaginaAjustada>
      <DocenteSectionHeader
        className="shrink-0"
        title="Estudiantes"
        subtitle="Listado del curso seleccionado"
        filtros={<FiltroCursoDocente />}
      />
      {!curso ? (
        <p className="shrink-0 text-sm text-muted-foreground">
          Selecciona un curso en el filtro de arriba.
        </p>
      ) : (
        <DataTable
          ajustada
          className="min-h-0 flex-1 flex flex-col"
          columnas={columnas}
          datos={filtrados}
          clave={(e) => e.idInscripcion}
          cargando={!listo}
          sinPaginacion
          etiquetaFilas="estudiantes"
          resetPaginaKey={busqueda}
          referenciaId={ref}
          referenciaGetId={(e) => e.idUsuarioEstudiante}
          referenciaCargado={listo}
          onReferenciaLimpiar={limpiar}
          filaProps={(e) => propsReferencia(e.idUsuarioEstudiante)}
          vacio={{
            titulo: hayFiltros ? "Sin resultados" : "Sin estudiantes",
            descripcion: hayFiltros
              ? "Prueba otro nombre o RUDE."
              : "No hay inscripciones en este curso.",
            hayFiltrosActivos: hayFiltros,
            onLimpiarFiltros: () => setBusqueda(""),
          }}
          toolbar={
            <TablaToolbar
              busqueda={busqueda}
              onBusquedaChange={setBusqueda}
              placeholderBusqueda="Filtrar por nombre o RUDE…"
              totalResultados={filtrados.length}
              etiquetaResultados="estudiantes"
              onLimpiarFiltros={
                hayFiltros ? () => setBusqueda("") : undefined
              }
            />
          }
        />
      )}
    </PaginaAjustada>
  );
}