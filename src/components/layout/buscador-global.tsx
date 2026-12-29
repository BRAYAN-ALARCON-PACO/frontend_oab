"use client";

import { Loader2, Search, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useEsMovil } from "@/hooks/use-es-movil";
import { useValorConRetardo } from "@/hooks/use-valor-con-retardo";
import { cn } from "@/lib/utils";

type EstadoBusqueda = "ayuda" | "cargando" | "resultados" | "vacio" | "error";

function atajoBusqueda(): string {
  if (typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)) {
    return "⌘K";
  }
  return "Ctrl K";
}

export function BuscadorGlobal<T>({
  className,
  placeholder,
  textoAyuda,
  ejemploAyuda,
  ariaLabel,
  buscar,
  renderOpcion,
  getKey,
  onSeleccionar,
  minChars = 2,
}: {
  className?: string;
  placeholder: string;
  textoAyuda: string;
  ejemploAyuda?: string;
  ariaLabel: string;
  minChars?: number;
  buscar: (termino: string, signal: AbortSignal) => Promise<T[]>;
  renderOpcion: (item: T, activa: boolean) => ReactNode;
  getKey: (item: T) => string | number;
  onSeleccionar: (item: T) => void;
}) {
  const esMovil = useEsMovil();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [valor, setValor] = useState("");
  const [foco, setFoco] = useState(false);
  const [sheetAbierto, setSheetAbierto] = useState(false);
  const [items, setItems] = useState<T[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(-1);
  const [atajoLabel] = useState(atajoBusqueda);

  const valorRetardado = useValorConRetardo(valor, 250);
  const termino = valorRetardado.trim();
  const panelAbierto = esMovil ? sheetAbierto : foco;

  const ejecutarBusqueda = useCallback(async () => {
    abortRef.current?.abort();
    if (termino.length < minChars) {
      setItems([]);
      setCargando(false);
      setError(false);
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setCargando(true);
    setError(false);
    try {
      const res = await buscar(termino, ctrl.signal);
      if (!ctrl.signal.aborted) {
        setItems(res);
        setIndiceActivo(res.length > 0 ? 0 : -1);
      }
    } catch {
      if (!ctrl.signal.aborted) {
        setItems([]);
        setError(true);
      }
    } finally {
      if (!ctrl.signal.aborted) setCargando(false);
    }
  }, [buscar, minChars, termino]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void ejecutarBusqueda();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [ejecutarBusqueda]);

  useEffect(() => {
    if (esMovil) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const escribiendo =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      if (escribiendo) return;
      if (e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
        setFoco(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setFoco(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [esMovil]);

  let estado: EstadoBusqueda = "ayuda";
  if (termino.length >= minChars) {
    if (cargando) estado = "cargando";
    else if (error) estado = "error";
    else if (items.length === 0) estado = "vacio";
    else estado = "resultados";
  }

  const cerrar = () => {
    setFoco(false);
    setSheetAbierto(false);
    setIndiceActivo(-1);
  };

  const seleccionar = (item: T) => {
    onSeleccionar(item);
    setValor("");
    setItems([]);
    cerrar();
    inputRef.current?.blur();
  };

  const onKeyDownInput = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cerrar();
      inputRef.current?.blur();
      return;
    }
    if (estado !== "resultados" || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndiceActivo((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndiceActivo((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Enter" && indiceActivo >= 0) {
      e.preventDefault();
      seleccionar(items[indiceActivo]!);
    }
  };

  const campoClass = cn(
    "flex h-11 w-full min-w-0 items-center gap-2 rounded-full border-[1.5px] border-celeste-500/40 bg-muted/60 px-2 transition-[width,box-shadow,background-color] duration-150",
    foco &&
      "border-celeste-500/60 bg-card shadow-[0_0_0_4px] shadow-celeste-500/15 ring-2 ring-celeste-500/30",
    !esMovil && "sm:w-80 lg:w-96",
  );

  const campoInterior = (
    <>
      <span
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-celeste-500/15 text-celeste-600 dark:text-celeste-300"
        aria-hidden
      >
        <Search className="size-4" />
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        role="combobox"
        aria-expanded={panelAbierto}
        aria-controls={listId}
        aria-activedescendant={
          indiceActivo >= 0 ? `${listId}-opt-${indiceActivo}` : undefined
        }
        aria-autocomplete="list"
        aria-label={ariaLabel}
        placeholder={placeholder}
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        value={valor}
        onChange={(e) => {
          setValor(e.target.value);
          setIndiceActivo(-1);
        }}
        onFocus={() => setFoco(true)}
        onBlur={() => {
          if (esMovil) return;
          window.setTimeout(() => {
            const active = document.activeElement;
            if (
              active?.closest("[data-slot=popover-content]") == null &&
              active !== inputRef.current
            ) {
              setFoco(false);
            }
          }, 150);
        }}
        onKeyDown={onKeyDownInput}
      />
      {valor.length > 0 ? (
        <button
          type="button"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Limpiar búsqueda"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setValor("");
            setItems([]);
            inputRef.current?.focus();
          }}
        >
          <X className="size-4" />
        </button>
      ) : !esMovil ? (
        <kbd className="hidden shrink-0 rounded-md border border-border bg-muted/80 px-1.5 py-0.5 text-xs font-medium text-muted-foreground sm:inline">
          {atajoLabel}
        </kbd>
      ) : null}
      {cargando ? (
        <Loader2
          className="size-4 shrink-0 animate-spin text-muted-foreground"
          aria-hidden
        />
      ) : null}
    </>
  );

  const panelLista = (
    <div className="flex max-h-[min(24rem,60vh)] flex-col">
      {estado === "resultados" || estado === "vacio" || estado === "cargando" ? (
        <div className="flex items-center justify-between border-b border-border px-3 py-2 text-sm">
          <span className="min-w-0 truncate font-medium text-foreground">
            {estado === "cargando"
              ? "Buscando…"
              : `Resultados para «${termino}»`}
            {estado === "resultados" ? (
              <span className="ml-1 text-muted-foreground">({items.length})</span>
            ) : null}
          </span>
          <kbd className="hidden rounded border border-border bg-muted px-1.5 text-xs text-muted-foreground sm:inline">
            Esc
          </kbd>
        </div>
      ) : null}
      <div id={listId} role="listbox" className="min-h-0 flex-1 overflow-y-auto py-1">
        {estado === "ayuda" ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            {textoAyuda}
            {ejemploAyuda ? (
              <>
                <br />
                <span className="text-xs">Ej.: {ejemploAyuda}</span>
              </>
            ) : null}
          </p>
        ) : null}
        {estado === "cargando" ? (
          <ul className="space-y-1 px-2 py-2" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li key={i} className="h-12 animate-pulse rounded-lg bg-muted/60" />
            ))}
          </ul>
        ) : null}
        {estado === "vacio" ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Sin resultados para «{termino}»
          </p>
        ) : null}
        {estado === "error" ? (
          <div className="space-y-2 px-4 py-3 text-sm">
            <p className="text-destructive">No se pudo buscar</p>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => void ejecutarBusqueda()}
            >
              Reintentar
            </Button>
          </div>
        ) : null}
        {estado === "resultados"
          ? items.map((item, i) => (
              <button
                key={getKey(item)}
                id={`${listId}-opt-${i}`}
                type="button"
                role="option"
                aria-selected={i === indiceActivo}
                className={cn(
                  "w-full px-3 py-2 text-left transition-colors",
                  i === indiceActivo ? "bg-muted" : "hover:bg-muted/70",
                )}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setIndiceActivo(i)}
                onClick={() => seleccionar(item)}
              >
                {renderOpcion(item, i === indiceActivo)}
              </button>
            ))
          : null}
      </div>
      {estado === "resultados" ? (
        <p className="shrink-0 border-t border-border px-3 py-2 text-xs text-muted-foreground">
          ↑↓ moverse · Enter abrir · Esc cerrar
        </p>
      ) : null}
    </div>
  );

  if (esMovil) {
    return (
      <div className={cn("min-w-0 w-full", className)}>
        <button
          type="button"
          className={campoClass}
          onClick={() => {
            setSheetAbierto(true);
            window.setTimeout(() => inputRef.current?.focus(), 50);
          }}
        >
          <span
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-celeste-500/15 text-celeste-600 dark:text-celeste-300"
            aria-hidden
          >
            <Search className="size-4" />
          </span>
          <span className="truncate text-base text-muted-foreground">Buscar…</span>
        </button>
        <Sheet open={sheetAbierto} onOpenChange={setSheetAbierto}>
          <SheetContent side="top" className="max-h-[85vh] p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>{ariaLabel}</SheetTitle>
            </SheetHeader>
            <div className="space-y-2 p-3 pt-4">
              <div className={campoClass}>{campoInterior}</div>
              <div className="rounded-xl border border-border bg-popover">
                {panelLista}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  return (
    <Popover open={foco} onOpenChange={setFoco}>
      <div className={cn("relative min-w-0", className)}>
        <PopoverAnchor asChild>
          <div className={campoClass}>{campoInterior}</div>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          sideOffset={8}
          className="w-[max(24rem,var(--radix-popover-trigger-width))] max-w-[calc(100vw-1.5rem)] p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={() => setFoco(false)}
        >
          {panelLista}
        </PopoverContent>
      </div>
    </Popover>
  );
}