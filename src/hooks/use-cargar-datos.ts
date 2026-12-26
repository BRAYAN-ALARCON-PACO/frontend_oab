"use client";

import { useEffect } from "react";

/**
 * Dispara la carga inicial sin setState síncrono dentro del effect (regla set-state-in-effect).
 */
export function useCargarDatos(
  cargar: () => void | Promise<void>,
  deps: ReadonlyArray<unknown>,
): void {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps provistas por el caller
  }, deps);
}