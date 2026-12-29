import { create } from "zustand";

import { fetchPeriodoActual } from "@/services/periodo.service";
import type { PeriodoActual } from "@/schemas/periodo.schema";

const SEIS_HORAS_MS = 6 * 60 * 60 * 1000;

type PeriodoState = PeriodoActual & {
  cargadoEn: number | null;
  diaCivil: string | null;
  cargando: boolean;
  error: string | null;
  cargar: (forzar?: boolean) => Promise<void>;
  debeRefrescar: () => boolean;
};

export const usePeriodoStore = create<PeriodoState>((set, get) => ({
  gestion: new Date().getFullYear(),
  trimestre: null,
  enFechas: false,
  ultimoTrimestre: null,
  cargadoEn: null,
  diaCivil: null,
  cargando: false,
  error: null,
  debeRefrescar: () => {
    const { cargadoEn, diaCivil } = get();
    if (cargadoEn == null) return true;
    if (Date.now() - cargadoEn > SEIS_HORAS_MS) return true;
    const hoy = new Date().toDateString();
    return diaCivil !== hoy;
  },
  cargar: async (forzar = false) => {
    if (!forzar && !get().debeRefrescar()) return;
    if (get().cargando) return;
    set({ cargando: true, error: null });
    try {
      const data = await fetchPeriodoActual();
      set({
        gestion: data.gestion,
        trimestre: data.trimestre,
        enFechas: data.enFechas,
        ultimoTrimestre: data.ultimoTrimestre,
        cargadoEn: Date.now(),
        diaCivil: new Date().toDateString(),
        cargando: false,
        error: null,
      });
    } catch (e) {
      set({
        cargando: false,
        error: e instanceof Error ? e.message : "No se pudo cargar el periodo",
      });
    }
  },
}));