import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CursoDocenteSeleccionado = {
  idGrado: number;
  idParalelo: number;
  label: string;
  esAsesor: boolean;
};

type DocenteState = {
  gestion: number | null;
  curso: CursoDocenteSeleccionado | null;
  idMateria: number | null;
  setGestion: (gestion: number) => void;
  setCurso: (curso: CursoDocenteSeleccionado | null) => void;
  setMateria: (idMateria: number | null) => void;
};

export const useDocenteStore = create<DocenteState>()(
  persist(
    (set) => ({
      gestion: null,
      curso: null,
      idMateria: null,
      setGestion: (gestion) => set({ gestion }),
      setCurso: (curso) => set({ curso, idMateria: null }),
      setMateria: (idMateria) => set({ idMateria }),
    }),
    { name: "oab-docente-contexto", partialize: (s) => ({
        gestion: s.gestion,
        curso: s.curso,
        idMateria: s.idMateria,
      }) },
  ),
);