"use client";

import { useCallback, useRef, useState } from "react";

import { mensajeDesdeApi } from "@/lib/api-error";

export function useEnvio<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const enCurso = useRef(false);

  const limpiarError = useCallback(() => setError(null), []);

  const enviar = useCallback(
    async (...args: TArgs) => {
      if (enCurso.current) return;
      enCurso.current = true;
      setEnviando(true);
      setError(null);
      try {
        return await fn(...args);
      } catch (e) {
        setError(mensajeDesdeApi(e));
        throw e;
      } finally {
        setEnviando(false);
        enCurso.current = false;
      }
    },
    [fn],
  );

  return { enviar, enviando, error, limpiarError };
}