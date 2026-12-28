"use client";

import { useEffect, useState } from "react";

export function useValorConRetardo(valor: string, retardoMs = 250): string {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const t = window.setTimeout(() => setRetrasado(valor), retardoMs);
    return () => window.clearTimeout(t);
  }, [valor, retardoMs]);

  return retrasado;
}