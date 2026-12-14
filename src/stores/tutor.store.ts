import { create } from "zustand";

import type { EstudianteSupervisado } from "@/schemas/tutor.schema";

type TutorState = {
  /** Usuario (tutor) al que pertenece la lista en memoria. */
  idUsuarioTutor: number | null;
  estudiantes: EstudianteSupervisado[];
  estudianteActivo: EstudianteSupervisado | null;
  setEstudiantes: (
    idUsuarioTutor: number,
    items: EstudianteSupervisado[],
  ) => void;
  setEstudianteActivo: (estudiante: EstudianteSupervisado | null) => void;
  clear: () => void;
};

export const useTutorStore = create<TutorState>((set) => ({
  idUsuarioTutor: null,
  estudiantes: [],
  estudianteActivo: null,
  setEstudiantes: (idUsuarioTutor, items) =>
    set({ idUsuarioTutor, estudiantes: items }),
  setEstudianteActivo: (estudiante) => set({ estudianteActivo: estudiante }),
  clear: () =>
    set({
      idUsuarioTutor: null,
      estudiantes: [],
      estudianteActivo: null,
    }),
}));