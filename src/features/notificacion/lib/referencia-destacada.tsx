"use client";

import { X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  type ReactNode,
  type RefObject,
} from "react";

import { Button } from "@/components/ui/button";

const DURACION_MS = 3000;

export function propsReferencia(id: number): { "data-ref-id": string } {
  return { "data-ref-id": String(id) };
}

function parseRefParam(raw: string | null): number | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

export function useReferenciaDestacada(): {
  ref: number | null;
  limpiar: () => void;
} {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const ref = useMemo(
    () => parseRefParam(searchParams.get("ref")),
    [searchParams],
  );

  const limpiar = () => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("ref");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return { ref, limpiar };
}

function desplazarEnContenedor(contenedor: HTMLElement, el: HTMLElement) {
  const cRect = contenedor.getBoundingClientRect();
  const eRect = el.getBoundingClientRect();
  const margen = 8;
  if (eRect.top < cRect.top + margen) {
    contenedor.scrollTop -= cRect.top + margen - eRect.top;
  } else if (eRect.bottom > cRect.bottom - margen) {
    contenedor.scrollTop += eRect.bottom - cRect.bottom + margen;
  }
}

type DestacarArgs<T> = {
  ref: number | null;
  items: T[];
  cargado: boolean;
  getId: (item: T) => number | null | undefined;
  limpiar: () => void;
  contenedorScroll?: HTMLElement | null;
  contenedorScrollRef?: RefObject<HTMLElement | null>;
};

export function useDestacarReferencia<T>({
  ref,
  items,
  cargado,
  getId,
  limpiar,
  contenedorScroll,
  contenedorScrollRef,
}: DestacarArgs<T>): void {
  const hayCoincidencia = useMemo(() => {
    if (ref == null) return false;
    return items.some((item) => getId(item) === ref);
  }, [getId, items, ref]);

  useEffect(() => {
    if (!cargado || ref == null || !hayCoincidencia) return;

    const selector = `[data-ref-id="${ref}"]`;
    const el = document.querySelector(selector);
    if (!el || !(el instanceof HTMLElement)) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const contenedor =
      contenedorScroll ?? contenedorScrollRef?.current ?? null;
    if (contenedor) {
      desplazarEnContenedor(contenedor, el);
    } else {
      el.scrollIntoView({
        block: "center",
        behavior: reducedMotion ? "auto" : "auto",
      });
    }

    el.classList.add("ref-resaltado");
    const t = window.setTimeout(() => {
      el.classList.remove("ref-resaltado");
      limpiar();
    }, DURACION_MS);

    return () => {
      window.clearTimeout(t);
      el.classList.remove("ref-resaltado");
    };
  }, [cargado, contenedorScroll, contenedorScrollRef, hayCoincidencia, limpiar, ref]);
}

export function avisoReferenciaAusenteVisible<T>(
  ref: number | null,
  cargado: boolean,
  items: T[],
  getId: (item: T) => number | null | undefined,
): boolean {
  if (!cargado || ref == null) return false;
  return !items.some((item) => getId(item) === ref);
}

type AvisoProps = {
  visible: boolean;
  onDescartar: () => void;
};

export function AvisoReferenciaAusente({ visible, onDescartar }: AvisoProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-sm text-foreground"
    >
      <p className="min-w-0 flex-1">
        No encontramos ese registro en la lista actual. Puede ser de otro período.
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0"
        aria-label="Descartar aviso"
        onClick={onDescartar}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}

export function ReferenciaDestacadaSuspense({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <Suspense fallback={fallback}>{children}</Suspense>;
}