"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  MoreHorizontal,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useMemo, useRef, useState } from "react";

import { EstadoCarga } from "@/components/shared/estado-carga";
import { EstadoError } from "@/components/shared/estado-error";
import { EstadoVacio } from "@/components/shared/estado-vacio";
import { PaginacionTabla } from "@/components/shared/paginacion-tabla";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDestacarReferencia } from "@/features/notificacion/lib/referencia-destacada";
import { useEsMovil } from "@/hooks/use-es-movil";
import { usePantallaTablaAjustada } from "@/hooks/use-pantalla-tabla-ajustada";
import { cn } from "@/lib/utils";

export type AlineacionColumna = "left" | "right" | "center";

export type ColumnaTabla<T> = {
  id: string;
  encabezado: string;
  celda: (fila: T) => ReactNode;
  alineacion?: AlineacionColumna;
  ordenable?: boolean;
  valorOrden?: (fila: T) => string | number | boolean | null | undefined;
  principal?: boolean;
  ocultarEnMovil?: boolean;
  className?: string;
};

export type AccionTabla<T> = {
  id: string;
  etiqueta: string;
  icono: LucideIcon;
  onClick: (fila: T) => void;
  destructiva?: boolean;
  confirm?: {
    titulo: string;
    descripcion: string;
    confirmLabel?: string;
  };
  soloIcono?: boolean;
};

type OrdenDireccion = "asc" | "desc" | "none";

export type OrdenInicial = {
  id: string;
  direccion: "asc" | "desc";
};

type DataTableProps<T> = {
  columnas: ColumnaTabla<T>[];
  datos: T[];
  clave: (fila: T) => string | number;
  cargando?: boolean;
  error?: string | null;
  onReintentar?: () => void;
  vacio: {
    titulo: string;
    descripcion?: string;
    hayFiltrosActivos?: boolean;
    onLimpiarFiltros?: () => void;
  };
  acciones?: (fila: T) => AccionTabla<T>[];
  filaProps?: (fila: T) => Record<string, string | undefined>;
  ordenInicial?: OrdenInicial;
  tamanosPagina?: number[];
  tamanoPaginaInicial?: number;
  sinPaginacion?: boolean;
  etiquetaFilas?: string;
  toolbar?: ReactNode;
  referenciaId?: number | null;
  referenciaGetId?: (fila: T) => number | null | undefined;
  onReferenciaLimpiar?: () => void;
  referenciaCargado?: boolean;
  resetPaginaKey?: string;
  contenedorClassName?: string;
  tablaClassName?: string;
  className?: string;
  ajustada?: boolean;
};

function alinearClase(alineacion?: AlineacionColumna) {
  if (alineacion === "right") return "text-right";
  if (alineacion === "center") return "text-center";
  return "text-left";
}

function compararValores(
  a: string | number | boolean | null | undefined,
  b: string | number | boolean | null | undefined,
  dir: "asc" | "desc",
): number {
  const vacio = (v: typeof a) => v === null || v === undefined || v === "";
  if (vacio(a) && vacio(b)) return 0;
  if (vacio(a)) return 1;
  if (vacio(b)) return -1;
  let cmp = 0;
  if (typeof a === "number" && typeof b === "number") {
    cmp = a - b;
  } else if (typeof a === "boolean" && typeof b === "boolean") {
    cmp = Number(a) - Number(b);
  } else {
    cmp = String(a).localeCompare(String(b), "es", { sensitivity: "base" });
  }
  return dir === "asc" ? cmp : -cmp;
}

export function DataTable<T>({
  columnas,
  datos,
  clave,
  cargando,
  error,
  onReintentar,
  vacio,
  acciones,
  filaProps,
  ordenInicial,
  tamanosPagina = [10, 25, 50],
  tamanoPaginaInicial = 25,
  sinPaginacion,
  etiquetaFilas = "registros",
  toolbar,
  referenciaId,
  referenciaGetId,
  onReferenciaLimpiar,
  referenciaCargado = true,
  resetPaginaKey = "",
  contenedorClassName,
  tablaClassName,
  className,
  ajustada = false,
}: DataTableProps<T>) {
  const esMovil = useEsMovil();
  const pantallaAjustada = usePantallaTablaAjustada();
  const ajustadaEfectiva = ajustada && pantallaAjustada && !esMovil;
  const scrollRegionRef = useRef<HTMLDivElement>(null);
  const [headConSombra, setHeadConSombra] = useState(false);

  const resetScrollRegion = useCallback(() => {
    scrollRegionRef.current?.scrollTo({ top: 0 });
  }, []);
  const [ordenCol, setOrdenCol] = useState(ordenInicial?.id ?? "");
  const [ordenDir, setOrdenDir] = useState<OrdenDireccion>(
    ordenInicial ? ordenInicial.direccion : "none",
  );
  const [tamanoPagina, setTamanoPagina] = useState(
    tamanosPagina.includes(tamanoPaginaInicial)
      ? tamanoPaginaInicial
      : tamanosPagina[0],
  );
  const [paginaUsuario, setPaginaUsuario] = useState<{
    key: string;
    pagina: number;
  } | null>(null);
  const [confirmAccion, setConfirmAccion] = useState<{
    fila: T;
    accion: AccionTabla<T>;
  } | null>(null);

  const columnasVisibles = useMemo(
    () => columnas.filter((c) => !(esMovil && c.ocultarEnMovil)),
    [columnas, esMovil],
  );

  const columnaPrincipal =
    columnas.find((c) => c.principal) ?? columnas[0];

  const datosOrdenados = useMemo(() => {
    if (!ordenCol || ordenDir === "none") return datos;
    const col = columnas.find((c) => c.id === ordenCol);
    if (!col?.valorOrden) return datos;
    const dir = ordenDir === "asc" ? "asc" : "desc";
    return [...datos].sort((a, b) =>
      compararValores(col.valorOrden!(a), col.valorOrden!(b), dir),
    );
  }, [columnas, datos, ordenCol, ordenDir]);

  const paginaParaRef = useMemo(() => {
    if (
      sinPaginacion ||
      referenciaId == null ||
      !referenciaGetId
    ) {
      return null;
    }
    const idx = datosOrdenados.findIndex(
      (f) => referenciaGetId(f) === referenciaId,
    );
    if (idx < 0) return null;
    return Math.floor(idx / tamanoPagina) + 1;
  }, [
    datosOrdenados,
    referenciaGetId,
    referenciaId,
    sinPaginacion,
    tamanoPagina,
  ]);

  const pagina = useMemo(() => {
    if (paginaUsuario?.key === resetPaginaKey) {
      return paginaUsuario.pagina;
    }
    return paginaParaRef ?? 1;
  }, [paginaParaRef, paginaUsuario, resetPaginaKey]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(datosOrdenados.length / tamanoPagina),
  );
  const paginaEfectiva = Math.min(pagina, totalPaginas);

  const filasPagina = useMemo(() => {
    if (sinPaginacion) return datosOrdenados;
    const inicio = (paginaEfectiva - 1) * tamanoPagina;
    return datosOrdenados.slice(inicio, inicio + tamanoPagina);
  }, [datosOrdenados, paginaEfectiva, sinPaginacion, tamanoPagina]);

  useDestacarReferencia({
    ref: referenciaId ?? null,
    items: datosOrdenados,
    cargado: referenciaCargado && !cargando,
    getId: referenciaGetId ?? (() => null),
    limpiar: onReferenciaLimpiar ?? (() => undefined),
    contenedorScrollRef: ajustadaEfectiva ? scrollRegionRef : undefined,
  });

  const ciclarOrden = (id: string) => {
    const irPrimera = () => {
      setPaginaUsuario({ key: resetPaginaKey, pagina: 1 });
      resetScrollRegion();
    };
    if (ordenCol !== id) {
      setOrdenCol(id);
      setOrdenDir("asc");
      irPrimera();
      return;
    }
    if (ordenDir === "asc") {
      setOrdenDir("desc");
      irPrimera();
      return;
    }
    if (ordenDir === "desc") {
      setOrdenDir("none");
      setOrdenCol("");
      irPrimera();
      return;
    }
    setOrdenDir("asc");
    irPrimera();
  };

  const ariaSort = (id: string): "ascending" | "descending" | "none" => {
    if (ordenCol !== id || ordenDir === "none") return "none";
    return ordenDir === "asc" ? "ascending" : "descending";
  };

  const desde =
    datosOrdenados.length === 0
      ? 0
      : (paginaEfectiva - 1) * tamanoPagina + 1;
  const hasta = sinPaginacion
    ? datosOrdenados.length
    : Math.min(paginaEfectiva * tamanoPagina, datosOrdenados.length);

  const renderAcciones = (fila: T) => {
    const lista = acciones?.(fila) ?? [];
    if (lista.length === 0) return null;

    const ejecutar = (accion: AccionTabla<T>) => {
      if (accion.confirm) {
        setConfirmAccion({ fila, accion });
        return;
      }
      accion.onClick(fila);
    };

  const normales = lista.filter((a) => !a.destructiva);
  const destructivas = lista.filter((a) => a.destructiva);

    if (lista.length <= 2) {
      return (
        <div className="flex flex-wrap justify-end gap-1">
          {lista.map((accion) => {
            const Icon = accion.icono;
            return (
              <Button
                key={accion.id}
                type="button"
                size="sm"
                variant={accion.destructiva ? "ghost" : "secondary"}
                className={accion.destructiva ? "text-destructive" : undefined}
                onClick={() => ejecutar(accion)}
              >
                <Icon className="size-3.5" aria-hidden />
                {accion.soloIcono ? (
                  <span className="sr-only">{accion.etiqueta}</span>
                ) : (
                  accion.etiqueta
                )}
              </Button>
            );
          })}
        </div>
      );
    }

    return (
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-8"
                aria-label="Acciones de fila"
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>Acciones</TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="end">
          {normales.map((accion) => {
            const Icon = accion.icono;
            return (
              <DropdownMenuItem
                key={accion.id}
                onClick={() => ejecutar(accion)}
              >
                <Icon className="size-4" />
                {accion.etiqueta}
              </DropdownMenuItem>
            );
          })}
          {destructivas.length > 0 && normales.length > 0 ? (
            <DropdownMenuSeparator />
          ) : null}
          {destructivas.map((accion) => {
            const Icon = accion.icono;
            return (
              <DropdownMenuItem
                key={accion.id}
                className="text-destructive focus:text-destructive"
                onClick={() => ejecutar(accion)}
              >
                <Icon className="size-4" />
                {accion.etiqueta}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const irPagina = (pagina: number) => {
    setPaginaUsuario({ key: resetPaginaKey, pagina });
    resetScrollRegion();
  };

  const paginacion =
    !cargando && !error && datosOrdenados.length > 0 && !sinPaginacion ? (
      <div
        className={cn(
          ajustadaEfectiva
            ? "shrink-0 border-t border-border px-4 py-3"
            : "px-4 pb-4",
        )}
      >
        <PaginacionTabla
          desde={desde}
          hasta={hasta}
          total={datosOrdenados.length}
          etiquetaFilas={etiquetaFilas}
          pagina={paginaEfectiva}
          totalPaginas={totalPaginas}
          tamanosPagina={tamanosPagina}
          tamanoPagina={tamanoPagina}
          onPaginaAnterior={() => irPagina(Math.max(1, paginaEfectiva - 1))}
          onPaginaSiguiente={() =>
            irPagina(Math.min(totalPaginas, paginaEfectiva + 1))
          }
          onTamanoPaginaChange={(n) => {
            setTamanoPagina(n);
            irPagina(1);
          }}
        />
      </div>
    ) : null;

  const theadClass = ajustadaEfectiva ? "bg-muted" : "bg-muted/80";

  return (
    <div
      className={cn(
        ajustadaEfectiva
          ? "flex min-h-0 flex-1 flex-col gap-3"
          : "space-y-4",
        className,
      )}
    >
      {toolbar ? <div className={ajustadaEfectiva ? "shrink-0" : undefined}>{toolbar}</div> : null}
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-border",
          ajustadaEfectiva && "flex min-h-0 flex-1 flex-col",
          contenedorClassName,
        )}
      >
        {cargando ? (
          <div
            className={cn(
              ajustadaEfectiva && "flex min-h-0 flex-1 flex-col overflow-auto",
            )}
          >
            <EstadoCarga
              variante={esMovil ? "tarjetas" : "tabla"}
              columnas={columnas.length}
            />
          </div>
        ) : error ? (
          <div
            className={cn(
              ajustadaEfectiva && "flex min-h-0 flex-1 flex-col overflow-auto",
            )}
          >
            <EstadoError
              descripcion={error}
              accion={
                onReintentar ? (
                  <Button type="button" onClick={onReintentar}>
                    Reintentar
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : datosOrdenados.length === 0 ? (
          <div
            className={cn(
              ajustadaEfectiva && "flex min-h-0 flex-1 flex-col overflow-auto",
            )}
          >
            <EstadoVacio
              titulo={vacio.titulo}
              descripcion={vacio.descripcion}
              accion={
                vacio.hayFiltrosActivos && vacio.onLimpiarFiltros ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={vacio.onLimpiarFiltros}
                  >
                    Limpiar filtros
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : esMovil ? (
          <ul className="divide-y divide-border">
            {filasPagina.map((fila) => {
              const props = filaProps?.(fila) ?? {};
              return (
                <li key={clave(fila)} className="p-4">
                  <article
                    className="space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
                    {...props}
                  >
                    {columnaPrincipal ? (
                      <div className="font-semibold text-foreground">
                        {columnaPrincipal.celda(fila)}
                      </div>
                    ) : null}
                    <dl className="space-y-2 text-sm">
                      {columnasVisibles
                        .filter((c) => c.id !== columnaPrincipal?.id)
                        .map((col) => (
                          <div key={col.id} className="flex justify-between gap-3">
                            <dt className="text-muted-foreground">{col.encabezado}</dt>
                            <dd className={cn("font-medium", alinearClase(col.alineacion))}>
                              {col.celda(fila)}
                            </dd>
                          </div>
                        ))}
                    </dl>
                    {acciones ? (
                      <div className="border-t border-border/60 pt-3">
                        {renderAcciones(fila)}
                      </div>
                    ) : null}
                  </article>
                </li>
              );
            })}
          </ul>
        ) : ajustadaEfectiva ? (
          <>
            <div
              ref={scrollRegionRef}
              role="region"
              tabIndex={0}
              aria-label={`Tabla de ${etiquetaFilas}`}
              className={cn(
                "min-h-[14rem] min-h-0 flex-1 overflow-auto overscroll-contain",
                headConSombra && "data-table-sticky-head-shadow",
              )}
              onScroll={(e) =>
                setHeadConSombra(e.currentTarget.scrollTop > 0)
              }
            >
              <table
                className={cn(
                  "min-w-full border-collapse text-sm",
                  tablaClassName,
                )}
              >
                <thead className={cn(theadClass, "sticky top-0 z-10")}>
                  <tr className="border-b border-border">
                    {columnas.map((col) => (
                      <th
                        key={col.id}
                        scope="col"
                        aria-sort={col.ordenable ? ariaSort(col.id) : undefined}
                        className={cn(
                          "px-4 py-3 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase",
                          alinearClase(col.alineacion),
                          col.className,
                        )}
                      >
                        {col.ordenable && col.valorOrden ? (
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 hover:text-foreground"
                            onClick={() => ciclarOrden(col.id)}
                          >
                            {col.encabezado}
                            {ordenCol === col.id && ordenDir === "asc" ? (
                              <ArrowUp className="size-3.5" aria-hidden />
                            ) : ordenCol === col.id && ordenDir === "desc" ? (
                              <ArrowDown className="size-3.5" aria-hidden />
                            ) : (
                              <ArrowUpDown
                                className="size-3.5 opacity-50"
                                aria-hidden
                              />
                            )}
                          </button>
                        ) : (
                          col.encabezado
                        )}
                      </th>
                    ))}
                    {acciones ? (
                      <th
                        scope="col"
                        className="px-4 py-3 text-right text-[13px] font-semibold tracking-wide text-muted-foreground uppercase"
                      >
                        Acciones
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody>
                  {filasPagina.map((fila) => {
                    const props = filaProps?.(fila) ?? {};
                    return (
                      <tr
                        key={clave(fila)}
                        className="border-t border-border/70 transition-colors hover:bg-muted/40"
                        {...props}
                      >
                        {columnas.map((col) => (
                          <td
                            key={col.id}
                            className={cn(
                              "px-4 py-3 text-sm tabular-nums",
                              alinearClase(col.alineacion),
                              col.className,
                            )}
                          >
                            {col.celda(fila)}
                          </td>
                        ))}
                        {acciones ? (
                          <td className="px-4 py-3 text-right">
                            {renderAcciones(fila)}
                          </td>
                        ) : null}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {paginacion}
          </>
        ) : (
          <div className="overflow-x-auto">
            <table className={cn("min-w-full border-collapse text-sm", tablaClassName)}>
              <thead className={theadClass}>
                <tr className="border-b border-border">
                  {columnas.map((col) => (
                    <th
                      key={col.id}
                      scope="col"
                      aria-sort={col.ordenable ? ariaSort(col.id) : undefined}
                      className={cn(
                        "px-4 py-3 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase",
                        alinearClase(col.alineacion),
                        col.className,
                      )}
                    >
                      {col.ordenable && col.valorOrden ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 hover:text-foreground"
                          onClick={() => ciclarOrden(col.id)}
                        >
                          {col.encabezado}
                          {ordenCol === col.id && ordenDir === "asc" ? (
                            <ArrowUp className="size-3.5" aria-hidden />
                          ) : ordenCol === col.id && ordenDir === "desc" ? (
                            <ArrowDown className="size-3.5" aria-hidden />
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-50" aria-hidden />
                          )}
                        </button>
                      ) : (
                        col.encabezado
                      )}
                    </th>
                  ))}
                  {acciones ? (
                    <th scope="col" className="px-4 py-3 text-right text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Acciones
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {filasPagina.map((fila) => {
                  const props = filaProps?.(fila) ?? {};
                  return (
                    <tr
                      key={clave(fila)}
                      className="border-t border-border/70 transition-colors hover:bg-muted/40"
                      {...props}
                    >
                      {columnas.map((col) => (
                        <td
                          key={col.id}
                          className={cn(
                            "px-4 py-3 text-sm tabular-nums",
                            alinearClase(col.alineacion),
                            col.className,
                          )}
                        >
                          {col.celda(fila)}
                        </td>
                      ))}
                      {acciones ? (
                        <td className="px-4 py-3 text-right">
                          {renderAcciones(fila)}
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!ajustadaEfectiva ? paginacion : null}
      </div>
      <ConfirmDialog
        open={!!confirmAccion}
        title={confirmAccion?.accion.confirm?.titulo ?? "Confirmar"}
        description={confirmAccion?.accion.confirm?.descripcion ?? ""}
        confirmLabel={confirmAccion?.accion.confirm?.confirmLabel ?? "Confirmar"}
        variante={confirmAccion?.accion.destructiva ? "destructiva" : "normal"}
        onConfirm={() => {
          if (confirmAccion) confirmAccion.accion.onClick(confirmAccion.fila);
          setConfirmAccion(null);
        }}
        onCancel={() => setConfirmAccion(null)}
      />
    </div>
  );
}