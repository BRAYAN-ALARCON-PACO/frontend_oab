import { create } from "zustand";

import { notificacionService } from "@/services/notificacion.service";

type NotificacionState = {
  noLeidas: number;
  setNoLeidas: (valor: number) => void;
  ajustarNoLeidas: (delta: number) => void;
  sincronizarContador: () => Promise<void>;
};

export const useNotificacionStore = create<NotificacionState>((set, get) => ({
  noLeidas: 0,

  setNoLeidas: (valor) => set({ noLeidas: Math.max(0, valor) }),

  ajustarNoLeidas: (delta) => {
    const actual = get().noLeidas;
    set({ noLeidas: Math.max(0, actual + delta) });
  },

  sincronizarContador: async () => {
    try {
      const total = await notificacionService.contador();
      set({ noLeidas: total });
    } catch {
      /* sin sesión o error de red */
    }
  },
}));