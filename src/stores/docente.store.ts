import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CursoDocenteSeleccionado = {
  idGrado: number;
  idParalelo: number;
  label: string;
  esAsesor: boolean;
};

export type CursoDocenteOpcion = {
  idGrado: number;
  idParalelo: number;
  grado: string;
  paralelo: string;
  esAsesor: boolean;
};

type DocenteState = {
  gestion: number | null;
  curso: CursoDocenteSeleccionado | null;
  cursos: CursoDocenteOpcion[];
  idMateria: number | null;
  /** null = contexto de cursos aún no cargado */
  esAsesorAlgunCurso: boolean | null;
  setGestion: (gestion: number) => void;
  setCursos: (cursos: CursoDocenteOpcion[]) => void;
  setCurso: (curso: CursoDocenteSeleccionado | null) => void;
  setMateria: (idMateria: number | null) => void;
  setEsAsesorAlgunCurso: (valor: boolean | null) => void;
};

export const useDocenteStore = create<DocenteState>()(
  persist(
    (set) => ({
      gestion: null,
      curso: null,
      cursos: [],
      idMateria: null,
      esAsesorAlgunCurso: null,
      setGestion: (gestion) => set({ gestion }),
      setCursos: (cursos) => set({ cursos }),
      setCurso: (curso) => set({ curso, idMateria: null }),
      setMateria: (idMateria) => set({ idMateria }),
      setEsAsesorAlgunCurso: (valor) => set({ esAsesorAlgunCurso: valor }),
    }),
    {
      name: "oab-docente-contexto",
      partialize: (s) => ({
        curso: s.curso,
        idMateria: s.idMateria,
      }),
    },
  ),
);