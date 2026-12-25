import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ContextoAdmin = {
  gestion: number | null;
  idNivel: number | null;
  idGrado: number | null;
  idParalelo: number | null;
};

type AdminState = ContextoAdmin & {
  setContexto: (ctx: Partial<ContextoAdmin>) => void;
  clearContexto: () => void;
};

const vacio: ContextoAdmin = {
  gestion: null,
  idNivel: null,
  idGrado: null,
  idParalelo: null,
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      ...vacio,
      setContexto: (ctx) => set((s) => ({ ...s, ...ctx })),
      clearContexto: () => set(vacio),
    }),
    {
      name: "oab-admin-contexto",
      partialize: (s) => ({
        gestion: s.gestion,
        idNivel: s.idNivel,
        idGrado: s.idGrado,
        idParalelo: s.idParalelo,
      }),
    },
  ),
);