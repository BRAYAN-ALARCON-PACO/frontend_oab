"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { API_ROUTES } from "@/constants/api";
import { resultadosBusquedaUsuariosSchema } from "@/schemas/busqueda.schema";
import { api } from "@/services/api";
import { cn } from "@/lib/utils";

export function BuscadorUsuarios({ className }: { className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [items, setItems] = useState<
    { idUsuario: number; etiqueta: string }[]
  >([]);

  const buscar = useCallback(async (texto: string) => {
    abortRef.current?.abort();
    if (texto.trim().length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const data = await api.get<unknown>(
        API_ROUTES.usuario.buscar(texto.trim(), 8),
      );
      const parsed = resultadosBusquedaUsuariosSchema.parse(data);
      setItems(
        parsed.map((u) => ({
          idUsuario: u.idUsuario,
          etiqueta: [u.paterno, u.materno, u.nombre].filter(Boolean).join(" "),
        })),
      );
    } catch {
      if (!ctrl.signal.aborted) setItems([]);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void buscar(q), 250);
    return () => window.clearTimeout(t);
  }, [q, buscar]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className={cn("relative min-w-0", className)}>
      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          placeholder="Buscar usuarios…"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAbierto(true);
          }}
          onFocus={() => setAbierto(true)}
          onBlur={() => window.setTimeout(() => setAbierto(false), 150)}
          aria-label="Buscar usuarios"
          autoComplete="off"
        />
      </div>
      {abierto && items.length > 0 ? (
        <ul className="absolute right-0 z-30 mt-1 max-h-64 w-[min(100vw-2rem,20rem)] overflow-y-auto rounded-lg border border-border bg-popover py-1 shadow-md">
          {items.map((item) => (
            <li key={item.idUsuario}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  router.push(
                    `/admin/usuarios?q=${encodeURIComponent(q)}&ref=${item.idUsuario}`,
                  );
                  setAbierto(false);
                  setQ("");
                }}
              >
                {item.etiqueta}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}