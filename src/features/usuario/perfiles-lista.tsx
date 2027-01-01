"use client";

import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";
import { avisos } from "@/lib/avisos";
import { useCargarDatos } from "@/hooks/use-cargar-datos";

import { DataTable, type ColumnaTabla } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { mensajeDesdeAxios } from "@/lib/api-error";
import { nombreCompleto } from "@/lib/usuario-display";

export type ColumnaPerfilExtra = {
  key: string;
  header: string;
  render: (row: Record<string, unknown>) => ReactNode;
};

type PerfilesListaProps = {
  titulo: string;
  cargar: () => Promise<Record<string, unknown>[]>;
  columnasExtra?: ColumnaPerfilExtra[];
};

export function PerfilesLista({ titulo, cargar, columnasExtra = [] }: PerfilesListaProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await cargar());
    } catch (error) {
      avisos.error(mensajeDesdeAxios(error));
    } finally {
      setLoading(false);
    }
  }, [cargar]);

  useCargarDatos(cargarDatos, [cargarDatos]);

  const columnas = useMemo((): ColumnaTabla<Record<string, unknown>>[] => {
    const base: ColumnaTabla<Record<string, unknown>>[] = [
      {
        id: "nombre",
        encabezado: "Nombre",
        principal: true,
        ordenable: true,
        valorOrden: (row) => {
          const usuario = row.usuario as { nombre: string; paterno: string; materno: string | null };
          return nombreCompleto(usuario);
        },
        celda: (row) => {
          const usuario = row.usuario as {
            nombre: string;
            paterno: string;
            materno: string | null;
          };
          return <span className="font-medium">{nombreCompleto(usuario)}</span>;
        },
      },
      {
        id: "username",
        encabezado: "Username",
        ordenable: true,
        valorOrden: (row) => (row.usuario as { username: string }).username,
        celda: (row) => {
          const usuario = row.usuario as { username: string };
          return `@${usuario.username}`;
        },
      },
      {
        id: "ci",
        encabezado: "CI",
        ordenable: true,
        valorOrden: (row) => (row.usuario as { ci: string }).ci,
        celda: (row) => (row.usuario as { ci: string }).ci,
      },
    ];

    const extra: ColumnaTabla<Record<string, unknown>>[] = columnasExtra.map((col) => ({
      id: col.key,
      encabezado: col.header,
      celda: (row) => col.render(row),
    }));

    return [...base, ...extra];
  }, [columnasExtra]);

  return (
    <PaginaAjustada>
      <PageHeader className="shrink-0" titulo={titulo} />
      <DataTable
        ajustada
        className="min-h-0 flex-1 flex flex-col"
        columnas={columnas}
        datos={rows}
        clave={(row) => {
          const usuario = row.usuario as { idUsuario?: number; username?: string } | undefined;
          return usuario?.idUsuario ?? usuario?.username ?? "perfil";
        }}
        cargando={loading}
        sinPaginacion
        etiquetaFilas="perfiles"
        vacio={{ titulo: "Sin registros" }}
      />
    </PaginaAjustada>
  );
}