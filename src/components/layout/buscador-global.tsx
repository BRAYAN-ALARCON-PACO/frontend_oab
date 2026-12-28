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
import { useValorConRetardo } from "@/hooks/use-valor-con-retardo";
import { cn } from "@/lib/utils";

type EstadoBusqueda = "ayuda" | "cargando" | "resultados" | "vacio" | "error";

export function BuscadorGlobal<T>({
  className,
  placeholder,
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
  ejemploAyuda: string;
  ariaLabel: string;
  minChars?: number;
  buscar: (termino: string, signal: AbortSignal) => Promise<T[]>;
  renderOpcion: (item: T, activa: boolean) => ReactNode;
  getKey: (item: T) => string | number;
  onSeleccionar: (item: T) => void;
}) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [valor, setValor] = useState("");
  const [foco, setFoco] = useState(false);
  const [movilAbierto, setMovilAbierto] = useState(false);
  const [items, setItems] = useState<T[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(-1);

  const valorRetardado = useValorConRetardo(valor, 250);
  const panelVisible = foco || movilAbierto;
  const termino = valorRetardado.trim();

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
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const escribiendo =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;
      if (e.key === "/" && !escribiendo) {
        e.preventDefault();
        inputRef.current?.focus();
        setMovilAbierto(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !escribiendo) {
        e.preventDefault();
        inputRef.current?.focus();
        setMovilAbierto(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  let estado: EstadoBusqueda = "ayuda";
  if (termino.length >= minChars) {
    if (cargando) estado = "cargando";
    else if (error) estado = "error";
    else if (items.length === 0) estado = "vacio";
    else estado = "resultados";
  }

  const cerrar = () => {
    setFoco(false);
    setMovilAbierto(false);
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

  const campo = (
    <div
      className={cn(
        "flex h-10 w-full items-center gap-2 rounded-lg border border-border bg-background px-3 focus-within:ring-2 focus-within:ring-ring/30",
      )}
    >
      <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={panelVisible}
        aria-controls={listId}
        aria-activedescendant={
          indiceActivo >= 0 ? `${listId}-opt-${indiceActivo}` : undefined
        }
        aria-autocomplete="list"
        aria-label={ariaLabel}
        placeholder={placeholder}
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground sm:text-base"
        value={valor}
        onChange={(e) => {
          setValor(e.target.value);
          setIndiceActivo(-1);
        }}
        onFocus={() => setFoco(true)}
        onBlur={() => {
          window.setTimeout(() => {
            if (!panelRef.current?.contains(document.activeElement)) {
              setFoco(false);
              setMovilAbierto(false);
            }
          }, 150);
        }}
        onKeyDown={onKeyDownInput}
      />
      {valor.length > 0 ? (
        <button
          type="button"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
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
      ) : (
        <kbd className="hidden shrink-0 rounded border border-border bg-muted/60 px-1.5 py-0.5 text-xs font-medium text-muted-foreground group-focus-within:hidden md:inline">
          /
        </kbd>
      )}
      {cargando ? (
        <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
      ) : null}
    </div>
  );

  const panel = panelVisible ? (
    <div
      ref={panelRef}
      className={cn(
        "absolute z-40 mt-1 w-[min(100vw-2rem,28rem)] min-w-[24rem] max-w-[min(100vw-1rem,28rem)] overflow-hidden rounded-xl border border-border bg-popover shadow-lg",
        movilAbierto && "fixed inset-x-3 top-20 z-50 w-auto min-w-0 max-w-none md:absolute md:inset-auto",
      )}
    >
      <div
        id={listId}
        role="listbox"
        className="max-h-72 overflow-y-auto py-1"
      >
        {estado === "ayuda" ? (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            Escribe al menos {minChars} letras para buscar
            <br />
            <span className="text-xs">Ej.: {ejemploAyuda}</span>
          </p>
        ) : null}
        {estado === "cargando" ? (
          <ul className="space-y-1 px-2 py-2" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li
                key={i}
                className="h-12 animate-pulse rounded-lg bg-muted/60"
              />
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
            <Button type="button" size="sm" variant="secondary" onClick={() => void ejecutarBusqueda()}>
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
        <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
          ↑↓ moverse · Enter abrir · Esc cerrar
        </p>
      ) : null}
    </div>
  ) : null;

  return (
    <div className={cn("group relative min-w-0", className)}>
      <div className="hidden md:block">
        {campo}
        {panel}
      </div>
      <div className="md:hidden">
        {!movilAbierto ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 shrink-0"
            aria-label={ariaLabel}
            onClick={() => {
              setMovilAbierto(true);
              window.setTimeout(() => inputRef.current?.focus(), 50);
            }}
          >
            <Search className="size-5" />
          </Button>
        ) : (
          <div className="space-y-2">
            {campo}
            {panel}
          </div>
        )}
      </div>
    </div>
  );
}