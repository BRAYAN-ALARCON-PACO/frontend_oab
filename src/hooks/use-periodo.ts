"use client";

import { useEffect } from "react";

import { usePeriodoStore } from "@/stores/periodo.store";

export function usePeriodo() {
  const gestion = usePeriodoStore((s) => s.gestion);
  const trimestre = usePeriodoStore((s) => s.trimestre);
  const enFechas = usePeriodoStore((s) => s.enFechas);
  const ultimoTrimestre = usePeriodoStore((s) => s.ultimoTrimestre);
  const cargando = usePeriodoStore((s) => s.cargando);
  const error = usePeriodoStore((s) => s.error);
  const cargadoEn = usePeriodoStore((s) => s.cargadoEn);
  const cargar = usePeriodoStore((s) => s.cargar);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void usePeriodoStore.getState().cargar();
      }
    };
    const onFocus = () => {
      void usePeriodoStore.getState().cargar();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return {
    gestion,
    trimestre,
    enFechas,
    ultimoTrimestre,
    cargando,
    error,
    cargadoOk: cargadoEn != null,
  };
}