"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type MigasDinamicas = Record<string, string>;

const MigasContext = createContext<{
  dinamicas: MigasDinamicas;
  setSegmento: (clave: string, etiqueta: string) => void;
} | null>(null);

export function MigasProvider({ children }: { children: ReactNode }) {
  const [dinamicas, setDinamicas] = useState<MigasDinamicas>({});

  const setSegmento = useCallback((clave: string, etiqueta: string) => {
    setDinamicas((prev) =>
      prev[clave] === etiqueta ? prev : { ...prev, [clave]: etiqueta },
    );
  }, []);

  const value = useMemo(
    () => ({ dinamicas, setSegmento }),
    [dinamicas, setSegmento],
  );

  return (
    <MigasContext.Provider value={value}>{children}</MigasContext.Provider>
  );
}

export function useMigasDinamicas() {
  const ctx = useContext(MigasContext);
  return ctx?.dinamicas ?? {};
}

/** Etiqueta para un segmento de ruta (p. ej. id de estudiante en tutor). */
export function useMigaDinamica(segmento: string, etiqueta: string | null) {
  const ctx = useContext(MigasContext);
  useEffect(() => {
    if (!ctx || etiqueta == null) return;
    ctx.setSegmento(segmento, etiqueta);
  }, [ctx, segmento, etiqueta]);
}